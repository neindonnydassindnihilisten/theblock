// THE BLOCK – Prüfung Aktionsschicht (Strang M, Paket M1a; Auftrag 2026-12-09-0218-m1; Bauzettel docs/plan/bauzettel-aktionen-mh.md, Abschnitt 5).
// Daten = Objekt D der Hauptfassung dist/der-block-spiel-raster-stadt.html (F58); Kerne über gesamt.js baue (dieselbe Gesamtwelt wie die Messungen).
// Eigene Soll-Liste der Handlungen (SOLL_IDS, aus den Entscheidungen, nicht aus dem Kern abgeschrieben); Folgen am Kern gemessen (Geld-Töpfe, Zustände).
// Gegenproben: test/k3-aktionen-mutationen.cjs (je Zeile eine verfälschte Kopie von aktionen.js, im selben Modus, zählt nur, wenn sie lädt – F68).
// Aufruf: node test/k3-aktionen.cjs [--ohne-gegenproben] [--nur A2]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), OHNE = A_.includes('--ohne-gegenproben') || MUT;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const FAELLE = A_.includes('--fall') ? new Set(A_[A_.indexOf('--fall') + 1].split(',')) : null;
const NUR = A_.includes('--nur') ? new Set(A_[A_.indexOf('--nur') + 1].split(',')) : null;
const PRUEF = ['A1 Liste vollständig', 'A2 Jede Handlung wirkt', 'A3 Ereignis kommt an', 'A4 Angebot = Kern', 'A5 Keine Knöpfe', 'A6 Geld nur über Kerne', 'A7 Gleichlauf', 'A8 Zusammenspiel Kampf'];   // A8: M1b
const log = MUT ? () => {} : console.log;
const erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); if (!ok || !MUT) (beleg[name] = beleg[name] || []).push(b); }
const AUSGANG = path.join(ROOT, 'art/karte3/aktionen-ausgangswert.txt');
log('=== Prüfung Aktionsschicht (test/k3-aktionen.cjs) ===');
if (!fs.existsSync(path.join(DIR, 'aktionen.js'))) {
  const z = ['Ausgangswert (' + new Date().toISOString() + '): ' + path.relative(ROOT, path.join(DIR, 'aktionen.js')) + ' fehlt', ...PRUEF.map(p => '  ✗ ' + p + ' – Kern fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  console.log(z.join('\n')); if (!MUT && !fs.existsSync(AUSGANG)) fs.writeFileSync(AUSGANG, z.join('\n') + '\n'); process.exit(1);
}
const lade = n => require(path.join(DIR, n + '.js'));
const KERNE = { K3: 'fundament', G3: 'geld', W3: 'wirtschaft', LW: 'lieferwagen', B3: 'betriebe', V3: 'verkehr', FU: 'fuss', L3: 'leute', N3: 'npc', M2: 'npc2', P3: 'polizei', P2: 'polizei2', OE: 'oepnv', MF: 'mitfahren', TX: 'taxi', SB: 'strassenbahn',
  AR: 'arbeit', KK: 'kleinkram', AU: 'aufstieg', IM: 'immobilien', WA: 'ware', LA: 'labor', FD: 'fund', FM: 'flohmarkt', TF: 'telefon', SU: 'sucht', RA: 'rausch', SP: 'spielstand', KU: 'kurier', VL: 'verkehrsleute', PW: 'polizeiwagen', AK: 'autoklau', SC: 'schaden', AH: 'autohaendler', RN: 'rennen', WT: 'wagentypen',
  // M1b: die Kerne der Spur C (in der Spieldatei über verknuepfe, hier über gesamt_c.js in derselben Reihenfolge)
  LB: 'leben', NK: 'nahkampf', SK: 'schuss', KR: 'kampfreaktion', CR: 'crews', SZ: 'szenen', IV: 'inventar', WF: 'wurf', ER: 'ermittlung' };
let M, GS, GC, AK3;
try { M = {}; for (const [k, n] of Object.entries(KERNE)) M[k] = lade(n); GS = lade('gesamt'); GC = lade('gesamt_c'); AK3 = lade('aktionen'); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }

// ---------- Daten: D der Hauptfassung (Zwischenspeicher je Inhalt der Datei) ----------
const HAUPT = path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html');
const DSTR = (() => {
  const st = fs.statSync(HAUPT), C = path.join(os.tmpdir(), 'aktionen-d-' + st.size + '-' + Math.floor(st.mtimeMs) + '.json');
  if (fs.existsSync(C)) return fs.readFileSync(C, 'utf8');
  const s = fs.readFileSync(HAUPT, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { const r = s.slice(i, j + 1); fs.writeFileSync(C, r); return r; } } }
  throw new Error('D nicht gefunden');
})();
const neueD = () => JSON.parse(DSTR);   // jede Welt eigene Daten (F71)
function welt(o = {}) {
  const D = neueD(), T = GS.baue(M, D, Object.assign({ saat: 3, start: 14 * 3600, messen: false }, o));
  GC.haenge_an(M, D, T);   // M1b: Leben, Nahkampf, Schuss, Kampfreaktion, Crews, Szenen, Inventar, Wurf, Ermittlung wie in der Spieldatei
  const A = new AK3.Aktionen({ T, daten: D }); return { T, D, A, W: T.W };
}
const setz = (W, x, y) => { W.spieler.x = x; W.spieler.y = y; };
const pf = dm => Math.round(dm * 100);
const bar = T => { const s = T.G.stand('sp:bar'); return s.s + s.w; };
const geld = (T, dm, sorte = 's') => T.G.schoepfe('sp:bar', pf(dm), sorte, 'entwickler');

// ---------- Soll-Liste (aus den Entscheidungen 25.11., 27.11. und den Nachträgen; Quelle je Block) ----------
// Die Prüfung verlangt je Eintrag eine Zeile im Kern; ob gebaut oder Lücke, sagt SOLL_GEBAUT (was es heute in den Kernen der Gesamtwelt gibt).
// MH-M K1: die Zeilen des Kesselhauses prüft test/k3-basis.cjs (eigene Welt mit Basis); gilt hier nur, wenn sein Beleg grün ist
// MH-M K2: die Zeilen des Growhauses prüft test/k3-growhaus.cjs (GH1–GH10, eigene Welt mit Basis und Growhaus); gilt hier nur, wenn sein Beleg ganz grün ist
const GH_GEPRUEFT = () => { try { return /ERGEBNIS: (\d+) von \1 Prüfungen grün/.test(require('fs').readFileSync(require('path').join(__dirname, '../art/karte3/growhaus-lauf.txt'), 'utf8')); } catch (e) { return false; } };
// MH-M K3: die Zeilen des Bausystems prüft test/k3-bauen.cjs (BU1–BU11, eigene Welt mit Basis, Growhaus und Bauen); gilt hier nur, wenn sein Beleg ganz grün ist
const BAU_GEPRUEFT = () => { try { return /ERGEBNIS: (\d+) von \1 Prüfungen grün/.test(require('fs').readFileSync(require('path').join(__dirname, '../art/karte3/bauen-lauf.txt'), 'utf8')); } catch (e) { return false; } };
const BASIS_GEPRUEFT = () => { try { return /ERGEBNIS: 9 von 9/.test(require('fs').readFileSync(require('path').join(__dirname, '../art/karte3/basis-lauf.txt'), 'utf8')); } catch (e) { return false; } };
const SOLL_IDS = {
  // 25.11. Taxi, Bus, Straßenbahn
  taxi_winken: 1, taxi_rufen: 1, taxi_einsteigen: 1, taxi_ziel: 1, taxi_vorspulen: 1, taxi_aussteigen: 1, bus_schein: 1, bus_einsteigen: 1, bus_schwarz: 1, bus_vorspulen: 1, bus_aussteigen: 1,
  tram_schein: 1, tram_einsteigen: 1, tram_schwarz: 1, tram_vorspulen: 1, tram_aussteigen: 1,
  // 25.11. Polizei
  kleidung_kaufen: 1, untertauchen: 1, auftauchen: 1, umziehen: 1, lackieren: 1, uniform: 1, kaution: 1, sitzen: 0,
  // 25.11. Geld
  abheben: 1, einzahlen: 1, ins_versteck: 1, aus_versteck: 1, portemonnaie: 0,
  // 25.11. Wirtschaft
  ueberfall: 1, schutzgeld_fordern: 1, schutzgeld_abholen: 1, betrieb_kaufen: 1, einnahmen_abholen: 1, waschen: 1, lieferung: 0,
  // 25.11. Leute
  ansprechen: 1, bedrohen: 1, berauben: 1, bestechen: 1, beziehungen: 0,
  // 27.11. Jobs, Aufstieg
  stelle_annehmen: 1, schicht_beginnen: 1, schicht_beenden: 1, kuendigen: 1, kurier_annehmen: 1, kurier_aufgeben: 1, pfand_abgeben: 1, gitarre_kaufen: 1, musik_spielen: 1, musik_aufhoeren: 1,
  tagelohn: 1, tagelohn_aufgeben: 1, taxi_fahren: 0, bus_fahren: 0, tram_fahren: 0, ruf: 0,
  // 27.11. Unterwelt
  aufhalten: 0, wagen_ein_aus: 0,
  wohnung_kaufen: 1, wohnung_verkaufen: 1, fach_einlegen: 1, fach_heraus: 1, haus_kaufen: 1, haus_verkaufen: 1, miete_abholen: 1, hehler_kaufen: 1, ticken: 1, labor_einrichten: 1, labor_abholen: 1, crews: 0, heist: 0,
  // 27.11. Aktivitäten
  telefon_abnehmen: 1, auftrag_annehmen: 1, auftrag_aufgeben: 1, rennen_starten: 1, szenen: 0, wuehlen: 1, fund_verkaufen: 1, floh_kaufen: 1, floh_feilschen: 1, floh_stand_auf: 1, floh_stand_zu: 1,
  // MH-M K1 (09.12.): Kesselhaus als Basis – Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1; Wirkung und Ort geprüft in test/k3-basis.cjs (BA1–BA8), die Basis hängt erst mit K1b an der Welt
  kh_schlafen: 1, kh_speichern: 1, kh_anziehen: 1, kh_waffe_ablegen: 1, kh_waffe_holen: 1, kh_ware_ablegen: 1, kh_ware_holen: 1,
  // MH-M K2 (09.12.): Growhaus – Entsch. „Immobilien und Geld“; Wirkung und Ort geprüft in test/k3-growhaus.cjs (GH1–GH10)
  gh_saeen: 1, gh_giessen: 1, gh_ernten: 1, gh_musik: 1, gh_pressen: 1, gh_topf_kaufen: 1, gh_presse_kaufen: 1, gh_wasser_kaufen: 1, gh_platte_kaufen: 1, gh_samen_kaufen: 1,
  // MH-M K3 (09.12.): Bausystem – Entsch. 12.11., 1:17 und 2:23 (bausystem.md); Wirkung und Ort geprüft in test/k3-bauen.cjs (BU1–BU11)
  bau_katalog: 1, bau_anfangen: 1, bau_arbeiten: 1, bau_abladen: 1, bau_bestellen: 1, bau_abholen: 1, bau_klauen: 1, bau_schmieren: 1,
  // 27.11. Autos
  auto_klauen: 1, reparieren: 1, auto_kaufen: 1, auto_holen: 1, tunen: 1,
  // 27.11. Technik
  speichern: 1, laden_stand: 0, kippen_kaufen: 1, rauchen: 1, ware_nehmen: 1, krankenhaus: 1,
  // 27.11. Kampf (M1b; Kerne nahkampf, schuss, wurf, leben): Schlagen, Schießen, Werfen, Kaufen, Nachladen, Waffe wählen, Geldbörse aufheben
  schlagen: 1, schiessen: 1, werfen: 1, waffe_kaufen: 1, munition_kaufen: 1, wurf_kaufen: 1, nachladen: 1, waffe_waehlen: 1, boerse_aufheben: 1, verband: 1,
  // 29.11. C8 Inventar und Ausrüstung (ausbau-1127.md Abschnitt 7): kaufen, Sturmhaube, ablegen im Versteck
  ausruestung: 1, sturmhaube_auf: 1, sturmhaube_ab: 1, ablegen: 1, holen: 1,
  // frühe Entscheidungen (geplant-nicht-im-plan.md)
  einbruch: 0, sonderlaeden: 0, einrichten: 0, gluecksspiel: 0, freizeit: 0, essen: 1
};
const HL = AK3.HANDLUNGEN || [], HJ = new Map(HL.map(x => [x.id, x]));
const lauf = n => !NUR || NUR.has(n.split(' ')[0]);

// ---------- A1 Liste vollständig ----------
if (lauf('A1')) {
  const P = 'A1 Liste vollständig';
  for (const [id, gebaut] of Object.entries(SOLL_IDS)) {
    const x = HJ.get(id); if (!x) { pruef(P, false, 'fehlt: ' + id); continue; }
    if (gebaut && typeof x.tue !== 'function') pruef(P, false, id + ': soll gebaut sein (Kern der Gesamtwelt vorhanden), ist aber ohne Aufruf');
    if (!gebaut && typeof x.tue === 'function' && !x.typ) pruef(P, false, id + ': Lücke laut Soll, aber mit Aufruf');
    if ((id === 'crews' || id === 'szenen') && x.typ !== 'automatisch') pruef(P, false, id + ': soll „automatisch“ sein (wirkt über Schlagen/Schießen, M1b), ist ' + (x.typ || (x.luecke ? 'Lücke' : 'Handlung')));
  }
  for (const x of HL) {
    const f = ['id', 'gruppe', 'text', 'quelle', 'wo', 'kern', 'paket'].filter(k => !x[k]); if (f.length) pruef(P, false, x.id + ': Felder fehlen ' + f);
    if (typeof x.tue === 'function' && (!x.aufruf || !x.folge || !Array.isArray(x.ev))) pruef(P, false, x.id + ': gebaut ohne Aufruf/Folge/Ereignisliste');
    if (typeof x.tue !== 'function' && !x.luecke && !x.typ) pruef(P, false, x.id + ': ohne Aufruf und ohne Lücke');
    if (x.luecke && !/^(M|R|H|U|K)\d|^M1b$/.test(x.paket)) pruef(P, false, x.id + ': Lücke ohne Paket (' + x.paket + ')');
    if (!(x.id in SOLL_IDS)) pruef(P, false, x.id + ': nicht in der Soll-Liste (Herkunft prüfen)');
    if (x.luecke && x.paket === 'M1b') pruef(P, false, x.id + ': noch Lücke M1b');   // M1b: keine Lücke mehr für dieses Paket
  }
  const md = typeof AK3.liste_md === 'function' ? AK3.liste_md() : '';
  const fehlt = HL.filter(x => !md.includes('`' + x.id + '`')).map(x => x.id); pruef(P, !fehlt.length && md.length > 0, 'Liste als Markdown: ' + (fehlt.length ? 'fehlt ' + fehlt.slice(0, 5) : HL.length + ' Zeilen'));
  pruef(P, true, 'Soll ' + Object.keys(SOLL_IDS).length + ', Kern ' + HL.length + ', davon gebaut ' + HL.filter(x => typeof x.tue === 'function').length);
}

// ---------- Fälle für A2/A3 (je gebaute Handlung: Vorbereitung, Folge am Kern, Gegenlage) ----------
// vor(w) → { ziel, arg } oder Text (Fall nicht herstellbar = rot); s = echte Sekunden danach; folge(w, v) → true/Text; gegen(w) → Lage, in der die Handlung nicht gelingen darf.
const ort = (w, art, f) => w.A.orte(art).find(o => !f || f(o));
// Vorbereitung, die abbricht (z. B. kein passender Ort in einer verfälschten Fassung), ist ein Befund, kein Absturz der Prüfung (Befund 09.12., 04:30)
const vorS = (F, w) => { try { return F.vor(w); } catch (er) { return 'Vorbereitung bricht ab: ' + er.message; } };
const an = (w, o) => setz(w.W, o.pk[o.pk.length - 1][0], o.pk[o.pk.length - 1][1]);
const weit = w => setz(w.W, -5000, -5000);
const ladenArt = (w, arten, extra) => ort(w, 'laden', o => arten.includes(o.laden) && o.pk.length > 1 && (!extra || extra(o)));
const offen = (w, o) => { const L = w.T.Wi.laeden.get(o.id), t = w.W.uhr.t, tag = Math.floor(t / 86400); return !!(L && w.T.Wi.offen(L, tag, (t - tag * 86400) / 60)); };
const handel = (w, o) => { const s = w.T.Be.S.get(o.id); return !!(s && s.handel && s.stand === 'offen' && !s.eigen); };
const tue = (w, id, v) => w.A.tue(id, v && v.ziel, v && v.arg);
// Tage vorspringen: je Tag ein Sprung auf 12 Uhr und ein Schritt (die Kerne rechnen ihre Tagesrunde)
const tage = (w, n) => { const t0 = w.W.uhr.tag; for (let d = 1; d <= n; d++) { w.W.uhr.t = (t0 + d) * 86400 + 12 * 3600; w.W.schritt(); } };
const FALL = {};
// Taxi
FALL.taxi_rufen = { vor: w => { const z = w.D.k3p.telefone.find(t => w.T.TX.platz_bei(t[1], t[2]).length); setz(w.W, z[1], z[2]); geld(w.T, 50); return {}; }, s: 1, folge: w => !!w.T.TX.ruf || w.T.TX.taxis.some(t => t.kunde) || 'kein Taxi unterwegs' };
// Winken: neben ein freies Taxi im Verkehr stellen (Lage wie im Kern: V.lage), bis 60 s warten, bis eines kommt
FALL.taxi_winken = { nochmal: 'kein_taxi', vor: w => { geld(w.T, 50); for (const h of w.A.orte('halt_bus').slice(0, 12)) { an(w, h); for (let i = 0; i < 30; i++) { for (const a of w.T.V.autos.filter(a => w.T.TX.frei(a))) { const q = w.T.V.lage(a); for (const p of w.T.TX.platz_bei(q.x, q.y)) { const g = w.T.TX.weg_fuer(a, p); if (g && w.T.TX.weg_laenge(a.seg, a.d, g, p, a.l) < 300) { setz(w.W, p.x, p.y); return {}; } } } w.W.laufe_echt(1); } } return 'kein freies Taxi im Verkehr'; }, s: 1, folge: w => w.T.TX.taxis.some(t => t.kunde) || 'kein Taxi gewunken' };
const imTaxi = w => { const z = w.D.k3p.telefone.find(t => w.T.TX.platz_bei(t[1], t[2]).length); setz(w.W, z[1], z[2]); geld(w.T, 200); w.A.tue('taxi_rufen');
  for (let i = 0; i < 400 && !w.T.TX.taxis.some(t => t.kunde && t.zustand === 'steht'); i++) w.W.laufe_echt(1);
  const t = w.T.TX.taxis.find(t => t.kunde && t.zustand === 'steht'); if (!t) return 'Taxi kam nicht'; const p = w.T.TX.pid.get(t.platz); setz(w.W, p.x, p.y); return {}; };
FALL.taxi_einsteigen = { vor: w => { const r = imTaxi(w); return typeof r === 'string' ? r : {}; }, s: 0.2, folge: w => !!w.T.TX.fahrt || 'keine Fahrt' };
const fahrtTaxi = w => { const r = imTaxi(w); if (typeof r === 'string') return r; const e = w.A.tue('taxi_einsteigen'); return e.ok ? {} : 'einsteigen: ' + e.grund; };
FALL.taxi_ziel = { nochmal: 'kein_platz_zum_losfahren', vor: w => { const r = fahrtTaxi(w); if (typeof r === 'string') return r; return { arg: w.T.TX.ziele().find(z => z.id).id }; }, s: 1, folge: w => !!(w.T.TX.fahrt && w.T.TX.fahrt.ziel) || 'kein Ziel' };
FALL.taxi_vorspulen = { vor: w => { const r = fahrtTaxi(w); if (typeof r === 'string') return r; const z = w.T.TX.ziele(); let e; for (let i = 0; i < 15; i++) { e = w.A.tue('taxi_ziel', null, z[z.length - 1].id); if (e.ok || e.grund !== 'kein_platz_zum_losfahren') break; w.W.laufe_echt(2); } if (!e.ok) return 'ziel: ' + e.grund; w.W.laufe_echt(1); return {}; }, s: 0.5, folge: (w, v) => !w.T.TX.fahrt || 'noch im Taxi' };
FALL.taxi_aussteigen = { vor: w => { const r = fahrtTaxi(w); return typeof r === 'string' ? r : {}; }, s: 0.2, folge: w => !w.T.TX.fahrt || 'noch im Taxi' };
// Bus und Bahn
for (const [k, K, Mk, art] of [['bus', 'O', 'MB', 'halt_bus'], ['tram', 'S', 'MT', 'halt_tram']]) {
  FALL[k + '_schein'] = { vor: w => { an(w, ort(w, art, o => o.daten.automat)); geld(w.T, 10); return { b: bar(w.T), n: w.T.O.scheine }; }, folge: (w, v) => (bar(w.T) < v.b && w.T.O.scheine === v.n + 1) || 'Schein ' + w.T.O.scheine + ', Geld ' + bar(w.T) };
  const amBus = w => { geld(w.T, 20); const H = [...w.T[K].halte.values()].filter(h => isFinite(h.sx)); for (const h of H.slice(0, 6)) { setz(w.W, h.sx, h.sy); for (let i = 0; i < 260; i++) { if (w.T[Mk].bus_am(h)) return {}; w.W.laufe_echt(1); } } return 'kein Fahrzeug am Halt'; };
  FALL[k + '_einsteigen'] = { vor: w => { w.W.uhr.stelle(9); return amBus(w); }, s: 0.2, folge: w => (w.T[Mk].fahrt && w.T[Mk].fahrt.wie !== 'keiner') || 'keine bezahlte Fahrt' };
  FALL[k + '_schwarz'] = { vor: w => { w.W.uhr.stelle(9); return amBus(w); }, s: 0.2, folge: w => (w.T[Mk].fahrt && w.T[Mk].fahrt.wie === 'keiner') || 'keine Schwarzfahrt' };
  const drin = w => { w.W.uhr.stelle(9); const r = amBus(w); if (typeof r === 'string') return r; const e = w.A.tue(k + '_einsteigen'); return e.ok ? {} : 'einsteigen: ' + e.grund; };
  FALL[k + '_vorspulen'] = { vor: w => { const r = drin(w); if (typeof r === 'string') return r; const z = w.T[Mk].ziele(); return z.length ? { arg: z[0].id ?? z[0] } : 'keine Ziele'; }, s: 0.5, folge: w => !w.T[Mk].fahrt || 'noch drin' };
  // Aussteigen gleich nach dem Einsteigen, solange das Fahrzeug noch am Halt steht (Aussteigen nur am Halt, mitfahren.js); unterwegs prüft vorspulen den Ausstieg am Ziel
  FALL[k + '_aussteigen'] = { vor: w => { const r = drin(w); return typeof r === 'string' ? r : {}; }, s: 0.2, folge: w => !w.T[Mk].fahrt || 'noch drin' };
}
// Polizei
FALL.kleidung_kaufen = { vor: w => { const o = ort(w, 'klamotten', o => offen(w, o)); an(w, o); geld(w.T, 200); return { k: w.T.Q.kleidung }; }, folge: (w, v) => w.T.Q.kleidung !== v.k || 'Kleidung gleich' };
FALL.untertauchen = { vor: w => { const u = w.T.Q.unterschlupfe()[0]; setz(w.W, u.x, u.y); return {}; }, folge: w => (w.T.Q.drin && w.T.Q.drin.art === 'unterschlupf') || 'nicht drin' };
const drinnen = w => { const u = w.T.Q.unterschlupfe()[0]; setz(w.W, u.x, u.y); const e = w.A.tue('untertauchen'); return e.ok ? {} : 'rein: ' + e.grund; };
FALL.auftauchen = { vor: drinnen, folge: w => !w.T.Q.drin || 'noch drin' };
FALL.umziehen = { vor: w => { const r = drinnen(w); return typeof r === 'string' ? r : { k: w.T.Q.kleidung }; }, folge: (w, v) => w.T.Q.kleidung !== v.k || 'Kleidung gleich' };
FALL.uniform = { vor: w => { an(w, ort(w, 'wache')); return {}; }, folge: w => w.T.Q.kleidung === 'uniform' || 'keine Uniform' };
FALL.kaution = { vor: w => { geld(w.T, 1000); w.T.Q.festnahme(); w.W.laufe_echt(1); return w.T.Q.gewahrsam ? { b: bar(w.T) } : 'keine Festnahme'; }, s: 0.2, folge: (w, v) => (!w.T.Q.gewahrsam && bar(w.T) < v.b) || 'noch in Gewahrsam' };
// Geld
FALL.abheben = { vor: w => { const a = ort(w, 'automat'); an(w, a); geld(w.T, 500); w.T.G.buche('sp:bar', 'sp:konto', pf(300), 'entwickler'); return { ziel: a.id, arg: pf(100), b: bar(w.T) }; }, folge: (w, v) => bar(w.T) > v.b || 'Bargeld nicht mehr' };
FALL.einzahlen = { vor: w => { w.W.uhr.stelle(10); const a = ort(w, 'automat', o => o.daten.schalter); an(w, a); geld(w.T, 500); return { ziel: a.id, arg: pf(100), b: bar(w.T) }; }, folge: (w, v) => bar(w.T) < v.b || 'Bargeld nicht weniger' };
FALL.ins_versteck = { vor: w => { const v = ort(w, 'versteck'); an(w, v); geld(w.T, 500); return { ziel: v.id, arg: pf(100), b: bar(w.T) }; }, folge: (w, v) => bar(w.T) === v.b - pf(100) || 'Bargeld ' + bar(w.T) };
FALL.aus_versteck = { vor: w => { const v = ort(w, 'versteck'); an(w, v); geld(w.T, 500); w.A.tue('ins_versteck', v.id, pf(200)); return { ziel: v.id, arg: pf(100), b: bar(w.T) }; }, folge: (w, v) => bar(w.T) === v.b + pf(100) || 'Bargeld ' + bar(w.T) };
// Wirtschaft
const laden = w => ladenArt(w, ['kiosk', 'spaeti', 'imbiss', 'baeckerei', 'supermarkt', 'fleischer', 'cafe'], o => handel(w, o) && offen(w, o) && w.T.Be.einzel(w.T.Be.S.get(o.id).L));
FALL.ueberfall = { vor: w => { const o = laden(w); an(w, o); return { ziel: o.id, b: bar(w.T) }; }, s: 12, folge: (w, v) => bar(w.T) > v.b || 'keine Beute' };
FALL.schutzgeld_fordern = { vor: w => { const o = laden(w); an(w, o); return { ziel: o.id }; }, s: 0.5, folge: (w, v) => !!(w.T.Be.S.get(v.ziel).schutz) || 'kein Schutzgeld vermerkt' };
FALL.schutzgeld_abholen = { vor: w => { const o = laden(w); an(w, o); w.A.tue('schutzgeld_fordern', o.id); tage(w, 8); an(w, o); return { ziel: o.id, b: bar(w.T) }; }, folge: (w, v) => bar(w.T) > v.b || 'nichts abgeholt' };
const gekauft = w => { const o = laden(w); an(w, o); geld(w.T, 500000); const e = w.A.tue('betrieb_kaufen', o.id); return e.ok ? { ziel: o.id } : 'kaufen: ' + e.grund; };
FALL.betrieb_kaufen = { vor: w => { const o = laden(w); an(w, o); geld(w.T, 500000); return { ziel: o.id }; }, folge: (w, v) => !!w.T.Be.S.get(v.ziel).eigen || 'nicht eigen' };
FALL.einnahmen_abholen = { vor: w => { const r = gekauft(w); if (typeof r === 'string') return r; tage(w, 3); an(w, ort(w, 'laden', o => o.id === r.ziel)); return Object.assign(r, { b: bar(w.T) }); }, folge: (w, v) => bar(w.T) > v.b || 'nichts abgeholt' };
FALL.waschen = { vor: w => { const r = gekauft(w); if (typeof r === 'string') return r; geld(w.T, 500, 'w'); return Object.assign(r, { arg: pf(100), b: w.T.G.stand('sp:bar').w }); }, folge: (w, v) => w.T.G.stand('sp:bar').w === v.b - pf(100) || 'Schwarzgeld ' + w.T.G.stand('sp:bar').w };
// Leute: ein Läufer bis an den Kontaktabstand
const neben = w => { if (!w.T.F.leute.length) { an(w, ort(w, 'halt_bus')); w.W.laufe_echt(8); } const F = w.T.F; for (const m of F.leute) { const q = w.T.N2.lage0 ? w.T.N2.lage0(m) : F.lage(m); if (q && isFinite(q.x)) { setz(w.W, q.x + 1, q.y); return { m }; } } return 'kein Läufer'; };
FALL.ansprechen = { vor: w => { const r = neben(w); return typeof r === 'string' ? r : { n: w.T.N2.z.angesprochen }; }, folge: (w, v) => w.T.N2.z.angesprochen === v.n + 1 || 'nicht gezählt' };
FALL.bedrohen = { vor: w => { const r = neben(w); return typeof r === 'string' ? r : { n: w.T.N2.z.bedroht }; }, s: 0.5, folge: (w, v) => w.T.N2.z.bedroht === v.n + 1 || 'nicht gezählt' };
FALL.berauben = { vor: w => { const r = neben(w); return typeof r === 'string' ? r : { n: w.T.N2.z.beraubt }; }, s: 0.5, folge: (w, v) => w.T.N2.z.beraubt === v.n + 1 || 'nicht gezählt' };
FALL.bestechen = { vor: w => { const r = neben(w); if (typeof r === 'string') return r; geld(w.T, 1000); return { arg: 500, n: w.T.N2.z.bestochen + w.T.N2.z.abgelehnt }; }, folge: (w, v) => w.T.N2.z.bestochen + w.T.N2.z.abgelehnt === v.n + 1 || 'nicht gezählt' };
// Jobs
const da = (w, o) => { an(w, o); return true; };
const jobLaden = w => ladenArt(w, w.T.Ar.R.ungelernt, o => offen(w, o) && da(w, o) && w.T.Ar.auskunft(o.id).ok);
FALL.stelle_annehmen = { vor: w => { const o = jobLaden(w); an(w, o); return { ziel: o.id }; }, folge: (w, v) => (w.T.Ar.stelle && w.T.Ar.stelle.id === v.ziel) || 'keine Stelle' };
const stelle = (w, beginnen) => { w.W.uhr.stelle(9); const o = jobLaden(w); if (!o) return 'kein Laden'; an(w, o); const e = w.A.tue('stelle_annehmen', o.id); if (!e.ok) return 'annehmen: ' + e.grund; if (beginnen) { const b = w.A.tue('schicht_beginnen'); if (!b.ok) return 'beginnen: ' + b.grund; } return { ziel: o.id }; };
FALL.schicht_beginnen = { vor: w => stelle(w, false), folge: w => !!w.T.Ar.schicht || 'keine Schicht' };
FALL.schicht_beenden = { vor: w => { const r = stelle(w, true); if (typeof r === 'string') return r; w.W.laufe(3600); return { b: bar(w.T) }; }, folge: (w, v) => (!w.T.Ar.schicht && bar(w.T) > v.b) || 'kein Lohn' };
FALL.kuendigen = { vor: w => stelle(w, false), folge: w => !w.T.Ar.stelle || 'Stelle noch da' };
const kiosk = w => ladenArt(w, ['kiosk'], o => offen(w, o) && da(w, o) && w.T.Ku.angebot(o.id).ok);
FALL.kurier_annehmen = { vor: w => { const o = kiosk(w); an(w, o); return { ziel: o.id }; }, folge: w => !!w.T.Ku.runde || 'keine Runde' };
FALL.kurier_aufgeben = { vor: w => { const o = kiosk(w); an(w, o); const e = w.A.tue('kurier_annehmen', o.id); return e.ok ? {} : 'annehmen: ' + e.grund; }, folge: w => !w.T.Ku.runde || 'Runde läuft' };
FALL.pfand_abgeben = { vor: w => { const o = ladenArt(w, w.T.Kk.R.pfand_arten, o => offen(w, o)); an(w, o); w.T.Kk.beutel = (w.T.Kk.beutel | 0) + 10; return { ziel: o.id, b: bar(w.T) }; }, folge: (w, v) => bar(w.T) > v.b || 'kein Pfand' };
FALL.gitarre_kaufen = { vor: w => { const o = ladenArt(w, [w.T.Kk.R.gitarre_art], o => offen(w, o)); an(w, o); geld(w.T, 200); return { ziel: o.id }; }, folge: w => !!w.T.Kk.gitarre || 'keine Gitarre' };
const gitarre = w => { const o = ladenArt(w, [w.T.Kk.R.gitarre_art], o => offen(w, o)); an(w, o); geld(w.T, 200); const e = w.A.tue('gitarre_kaufen', o.id); if (!e.ok) return 'gitarre: ' + e.grund; const h = ort(w, 'halt_bus'); an(w, h); return {}; };
FALL.musik_spielen = { vor: gitarre, folge: w => !!w.T.Kk.musik || 'spielt nicht' };
FALL.musik_aufhoeren = { vor: w => { const r = gitarre(w); if (typeof r === 'string') return r; const e = w.A.tue('musik_spielen'); return e.ok ? {} : 'spielen: ' + e.grund; }, s: 3, folge: w => !w.T.Kk.musik || 'spielt noch' };
const tagelohnOrt = w => { w.W.uhr.stelle(7); return ladenArt(w, w.T.Kk.R.tagelohn_arten, o => offen(w, o) && da(w, o) && (w.T.Kk.tagelohn_auskunft(o.id) || {}).ok !== false); };
FALL.tagelohn = { vor: w => { const o = tagelohnOrt(w); if (!o) return 'kein Betrieb'; an(w, o); return { ziel: o.id }; }, folge: w => !!w.T.Kk.tagelohn || 'kein Tagelohn' };
FALL.tagelohn_aufgeben = { vor: w => { const o = tagelohnOrt(w); if (!o) return 'kein Betrieb'; an(w, o); const e = w.A.tue('tagelohn', o.id); return e.ok ? {} : 'anheuern: ' + e.grund; }, folge: w => !w.T.Kk.tagelohn || 'Tagelohn läuft' };
// Unterwelt
const wohnung = w => { const o = ort(w, 'wohnung'); an(w, o); geld(w.T, 2000000); return { ziel: o.id }; };
FALL.wohnung_kaufen = { vor: wohnung, folge: (w, v) => !!w.T.Im.eigen(v.ziel) || 'nicht eigen' };
const eigeneW = w => { const r = wohnung(w); const e = w.A.tue('wohnung_kaufen', r.ziel); return e.ok ? r : 'kaufen: ' + e.grund; };
FALL.wohnung_verkaufen = { vor: eigeneW, folge: (w, v) => !w.T.Im.eigen(v.ziel) || 'noch eigen' };
FALL.fach_einlegen = { vor: w => { const r = eigeneW(w); return typeof r === 'string' ? r : Object.assign(r, { arg: pf(100), b: bar(w.T) }); }, folge: (w, v) => bar(w.T) === v.b - pf(100) || 'Bargeld ' + bar(w.T) };
FALL.fach_heraus = { vor: w => { const r = eigeneW(w); if (typeof r === 'string') return r; w.A.tue('fach_einlegen', r.ziel, pf(300)); return Object.assign(r, { arg: pf(100), b: bar(w.T) }); }, folge: (w, v) => bar(w.T) === v.b + pf(100) || 'Bargeld ' + bar(w.T) };
const haus = w => { w.W.laufe(60); const o = ort(w, 'mietshaus', o => o.daten.s === 'einfach'); an(w, o); geld(w.T, 9000000); return { ziel: o.id }; };
FALL.haus_kaufen = { vor: haus, folge: (w, v) => !!w.T.Im.haus_eigen(v.ziel) || 'nicht eigen' };
const eigenH = w => { const r = haus(w); const e = w.A.tue('haus_kaufen', r.ziel); return e.ok ? r : 'kaufen: ' + e.grund; };
FALL.haus_verkaufen = { vor: eigenH, folge: (w, v) => !w.T.Im.haus_eigen(v.ziel) || 'noch eigen' };
FALL.miete_abholen = { vor: w => { const r = eigenH(w); if (typeof r === 'string') return r; w.W.uhr.t = (w.T.Wi.T.monat_tage + 1) * 86400 + 10 * 3600; w.W.laufe(60); an(w, ort(w, 'mietshaus', o => o.id === r.ziel)); return Object.assign(r, { b: bar(w.T) }); }, folge: (w, v) => bar(w.T) > v.b || 'keine Miete' };
const sorte0 = w => Object.keys(w.T.Wa.R.sorten)[0];
FALL.hehler_kaufen = { vor: w => { w.W.uhr.stelle(20); const o = ort(w, 'hehler'); an(w, o); geld(w.T, 2000); return { ziel: o.id, arg: { sorte: sorte0(w), n: 1 } }; }, folge: w => w.T.Wa.in_tasche() > 0 || 'Tasche leer' };
FALL.ticken = { vor: w => { w.W.uhr.stelle(20); const o = ort(w, 'hehler'); an(w, o); geld(w.T, 2000); const e = w.A.tue('hehler_kaufen', o.id, { sorte: sorte0(w), n: 5 }); if (!e.ok) return 'hehler: ' + e.grund; const r = neben(w); return typeof r === 'string' ? r : { arg: sorte0(w), b: bar(w.T) }; }, s: 0.5, folge: (w, v) => bar(w.T) > v.b || 'nichts verkauft' };
const labW = w => { const r = eigeneW(w); return r; };
FALL.labor_einrichten = { vor: w => { const r = labW(w); return typeof r === 'string' ? r : Object.assign(r, { arg: sorte0(w) }); }, folge: (w, v) => !!w.T.La.labor(v.ziel) || 'kein Labor' };
FALL.labor_abholen = { vor: w => { const r = labW(w); if (typeof r === 'string') return r; const e = w.A.tue('labor_einrichten', r.ziel, sorte0(w)); if (!e.ok) return 'einrichten: ' + e.grund; w.W.uhr.t += 3 * 86400; w.W.laufe_echt(1); an(w, ort(w, 'wohnung', o => o.id === r.ziel)); return Object.assign(r, { n: w.T.Wa.in_tasche() }); }, folge: (w, v) => w.T.Wa.in_tasche() > v.n || 'nichts geholt' };
// Aktivitäten
const klingelt = w => { for (let i = 0; i < 240; i++) { const k = w.T.Tf.klingelnde()[0]; if (k) { setz(w.W, k.x, k.y); return { ziel: k.id }; } w.W.laufe_echt(1); } return 'kein Telefon klingelt'; };
FALL.telefon_abnehmen = { vor: w => { w.W.uhr.stelle(10); return klingelt(w); }, folge: w => !!w.T.Tf.angebot || 'kein Angebot' };
const abgenommen = w => { w.W.uhr.stelle(10); const r = klingelt(w); if (typeof r === 'string') return r; const e = w.A.tue('telefon_abnehmen', r.ziel); return e.ok ? r : 'abnehmen: ' + e.grund; };
FALL.auftrag_annehmen = { vor: w => { const r = abgenommen(w); return typeof r === 'string' ? r : {}; }, folge: w => !!w.T.Tf.auftrag || 'kein Auftrag' };
FALL.auftrag_aufgeben = { vor: w => { const r = abgenommen(w); if (typeof r === 'string') return r; const e = w.A.tue('auftrag_annehmen'); return e.ok ? {} : 'annehmen: ' + e.grund; }, folge: w => !w.T.Tf.auftrag || 'Auftrag läuft' };
FALL.wuehlen = { vor: w => { const o = ort(w, 'fund', o => o.daten.art === 'tonne'); an(w, o); return { ziel: o.id, n: w.T.Fd.z.gewuehlt }; }, folge: (w, v) => w.T.Fd.z.gewuehlt === v.n + 1 || 'nicht gewühlt' };
FALL.fund_verkaufen = { vor: w => { for (const o of w.A.orte('fund').filter(o => o.daten.art === 'tonne').slice(0, 40)) { an(w, o); w.A.tue('wuehlen', o.id); if (w.T.Fd.tasche.length) break; } if (!w.T.Fd.tasche.length) return 'nichts gefunden'; const t = ladenArt(w, [w.T.Fd.R.troedel_art], o => offen(w, o)); an(w, t); return { ziel: t.id, b: bar(w.T) }; }, folge: (w, v) => bar(w.T) > v.b || 'nichts verkauft' };
const markt = w => { for (let d = 0; d < 8; d++) { w.W.uhr.t = (w.W.uhr.tag + 1) * 86400 + 10 * 3600; w.T.Fm.staende(); const s = w.T.Fm.staende().find(s => s.auf); if (s) { setz(w.W, s.x, s.y); geld(w.T, 500); return { ziel: s.id }; } } return 'kein Markttag'; };
FALL.floh_kaufen = { vor: w => { const r = markt(w); return typeof r === 'string' ? r : Object.assign(r, { arg: 0, b: bar(w.T) }); }, folge: (w, v) => bar(w.T) < v.b || 'nichts gekauft' };
FALL.floh_feilschen = { vor: w => { const r = markt(w); if (typeof r === 'string') return r; const a = w.T.Fm.angebot(r.ziel)[0]; if (!a) return 'Stand ohne Ware'; return Object.assign(r, { arg: { i: 0, pf: Math.max(50, Math.round(a.preis_pf * 0.8 / 50) * 50) }, n: w.T.Fm.z.gebote }); }, folge: (w, v) => w.T.Fm.z.gebote === v.n + 1 || 'kein Gebot gezählt' };
const flohplatz = w => { const r = markt(w); if (typeof r === 'string') return r; for (const o of w.A.orte('fund').filter(o => o.daten.art === 'tonne').slice(0, 60)) { an(w, o); w.A.tue('wuehlen', o.id); if (w.T.Fd.tasche.length >= 3) break; } if (!w.T.Fd.tasche.length) return 'nichts gefunden'; const o = ort(w, 'flohplatz'); if (!o) return 'kein eigener Platz'; an(w, o); return { ziel: o.id }; };
FALL.floh_stand_auf = { vor: w => { const r = flohplatz(w); return typeof r === 'string' ? r : Object.assign(r, { arg: 1 }); }, folge: w => !!w.T.Fm.eigen || 'kein Stand' };
FALL.floh_stand_zu = { vor: w => { const r = flohplatz(w); if (typeof r === 'string') return r; const e = w.A.tue('floh_stand_auf', r.ziel, 1); return e.ok ? {} : 'stand_auf: ' + e.grund; }, folge: w => !w.T.Fm.eigen || 'Stand steht' };
// Autos
FALL.auto_klauen = { vor: w => { for (const p of w.D.k3v.netz.parken) { if (w.T.V.belegt.get(p.id) === 'fest') { setz(w.W, p.x, p.y); w.W.laufe_echt(1); return {}; } } return 'kein geparktes Auto'; }, s: 8, folge: w => !!w.T.auto || 'nicht im Wagen' };
const haendler = w => { const o = ort(w, 'haendler'); an(w, o); geld(w.T, 20000); return { ziel: o.id, arg: w.D.k3ah.angebot[0].modell }; };
FALL.auto_kaufen = { vor: haendler, folge: w => w.T.AH.besitz.length > 0 || 'kein Besitz' };
FALL.auto_holen = { vor: w => { const r = haendler(w); const e = w.A.tue('auto_kaufen', r.ziel, r.arg); if (!e.ok) return 'kaufen: ' + e.grund; return { ziel: r.ziel, arg: w.T.AH.besitz[0].id, n: w.T.AH.z.geholt }; }, folge: (w, v) => w.T.AH.z.geholt === v.n + 1 || 'nicht geholt' };
// Technik
FALL.speichern = { vor: w => { const r = eigeneW(w); return typeof r === 'string' ? r : r; }, folge: w => w.T.Sp.z.gespeichert === 1 || 'nicht gespeichert' };
FALL.kippen_kaufen = { vor: w => { const x = w.A.je.get('kippen_kaufen'); const o = ort(w, 'laden', o => x.filter(o, w.T) && offen(w, o) && o.pk.length > 1); an(w, o); geld(w.T, 20); return { ziel: o.id, b: bar(w.T) }; }, folge: (w, v) => bar(w.T) < v.b || 'nichts bezahlt' };
FALL.rauchen = { gegen: g => { g.T.Su.kippen = 0; }, vor: w => { const x = w.A.je.get('kippen_kaufen'); const o = ort(w, 'laden', o => x.filter(o, w.T) && offen(w, o) && o.pk.length > 1); an(w, o); geld(w.T, 20); w.A.tue('kippen_kaufen', o.id); return { n: w.T.Su.kippen }; }, s: 0.5, folge: (w, v) => w.T.Su.kippen === v.n - 1 || 'keine Kippe weniger' };
FALL.ware_nehmen = { vor: w => { w.W.uhr.stelle(20); const o = ort(w, 'hehler'); an(w, o); geld(w.T, 2000); const e = w.A.tue('hehler_kaufen', o.id, { sorte: sorte0(w), n: 2 }); return e.ok ? { arg: sorte0(w), n: w.T.Wa.in_tasche() } : 'hehler: ' + e.grund; }, s: 0.5, folge: (w, v) => w.T.Wa.in_tasche() === v.n - 1 || 'nichts genommen' };

// ---------- M1b: Kampf, Leben, Inventar (Kerne der Spur C) ----------
const LB = w => w.T.L, schlecht = (w, n = 40) => { const r = w.T.L.schaden(n, 'schlag'); if (!r || r.ok === false) throw new Error('Schaden geht nicht: ' + (r && r.grund)); };
const lbOffen = (w, liste) => liste.find(o => w.T.L.offen(o.daten.auf) && (!w.T.Be || !w.T.Be.S.get(o.id) || w.T.Be.S.get(o.id).stand === 'offen'));
FALL.krankenhaus = { vor: w => { an(w, ort(w, 'krankenhaus')); schlecht(w); geld(w.T, 200); return { b: bar(w.T) }; }, folge: (w, v) => (LB(w).leben === LB(w).R.leben_max && bar(w.T) < v.b) || 'Leben ' + LB(w).leben };
FALL.verband = { vor: w => { const o = lbOffen(w, w.A.orte('apotheke')); if (!o) return 'keine offene Apotheke'; an(w, o); schlecht(w); geld(w.T, 50); return { ziel: o.id, l: LB(w).leben }; }, folge: (w, v) => LB(w).leben === v.l + LB(w).R.verband_plus || 'Leben ' + LB(w).leben };
FALL.essen = { vor: w => { const o = lbOffen(w, w.A.orte('imbiss')); if (!o) return 'kein offener Imbiss'; an(w, o); schlecht(w); geld(w.T, 50); return { ziel: o.id, l: LB(w).leben }; }, folge: (w, v) => (LB(w).leben > v.l && LB(w).satt_bis > w.W.uhr.t) || 'Leben ' + LB(w).leben };
// Waffenhändler: offen nach dem Kern (Schuss misst Öffnung über Wirtschaft)
const wh = w => { const o = w.A.orte('waffenhaendler').find(o => w.T.Sw.offen(o.daten)); if (!o) return 'kein offener Waffenhändler'; an(w, o); geld(w.T, 3000); return { ziel: o.id }; };
const hatWaffe = (w, waffe = 'pistole') => { const r = wh(w); if (typeof r === 'string') return r; const e = w.A.tue('waffe_kaufen', r.ziel, waffe); return e.ok ? r : 'kaufen: ' + e.grund; };
const inHand = (w, waffe = 'pistole') => { const r = hatWaffe(w, waffe); if (typeof r === 'string') return r; const e = w.A.tue('waffe_waehlen', null, waffe); return e.ok ? r : 'wählen: ' + e.grund; };
FALL.waffe_kaufen = { vor: w => { const r = wh(w); return typeof r === 'string' ? r : Object.assign(r, { arg: 'pistole' }); }, folge: w => w.T.Q.inventar.waffen.includes('pistole') || 'keine Pistole' };
FALL.munition_kaufen = { vor: w => { const r = hatWaffe(w); if (typeof r === 'string') return r; return Object.assign(r, { arg: 'pistole', n: w.T.Sw.mun.get('pistole').vorrat }); }, folge: (w, v) => w.T.Sw.mun.get('pistole').vorrat === v.n + w.T.Sw.R.waffen.pistole.packung || 'Vorrat ' + w.T.Sw.mun.get('pistole').vorrat };
FALL.waffe_waehlen = { vor: w => { const r = hatWaffe(w); return typeof r === 'string' ? r : { arg: 'pistole' }; }, folge: w => w.T.Sw.hand() === 'pistole' || 'Hand ' + w.T.Sw.hand() };
FALL.schiessen = { vor: w => { const r = inHand(w); return typeof r === 'string' ? r : { n: w.T.Sw.z.schuesse, mag: w.T.Sw.mun.get('pistole').mag }; }, s: 0.05, folge: (w, v) => (w.T.Sw.z.schuesse === v.n + 1 && w.T.Sw.mun.get('pistole').mag === v.mag - 1) || 'Schüsse ' + w.T.Sw.z.schuesse + ', Magazin ' + w.T.Sw.mun.get('pistole').mag };
FALL.nachladen = { vor: w => { const r = inHand(w); if (typeof r === 'string') return r; const e = w.A.tue('schiessen'); return e.ok ? {} : 'schießen: ' + e.grund; }, s: 2, folge: w => { const M_ = w.T.Sw.mun.get('pistole'); return (M_.mag === w.T.Sw.R.waffen.pistole.magazin && !w.T.Sw.lade_w) || 'Magazin ' + M_.mag + ', lädt ' + w.T.Sw.lade_w; } };   // nach der Nachladezeit voll (Befund 14)
// Wurfwaffen: ein offener Laden mit Flaschen
const wl = w => { const o = w.A.orte('wurfladen').find(o => o.daten.sortiment.includes('flasche') && w.T.Wf.offen(o.daten)); if (!o) return 'kein offener Laden mit Flaschen'; an(w, o); geld(w.T, 50); return { ziel: o.id }; };
FALL.wurf_kaufen = { vor: w => { const r = wl(w); return typeof r === 'string' ? r : Object.assign(r, { arg: 'flasche', n: w.T.Wf.stueck('flasche') }); }, folge: (w, v) => w.T.Wf.stueck('flasche') === v.n + 1 || 'Stück ' + w.T.Wf.stueck('flasche') };
FALL.werfen = { vor: w => { const r = wl(w); if (typeof r === 'string') return r; let e = w.A.tue('wurf_kaufen', r.ziel, 'flasche'); if (!e.ok) return 'kaufen: ' + e.grund; e = w.A.tue('waffe_waehlen', null, 'flasche'); if (!e.ok) return 'wählen: ' + e.grund; return { n: w.T.Wf.z.wuerfe, st: w.T.Wf.stueck('flasche') }; }, s: 2, folge: (w, v) => (w.T.Wf.z.wuerfe === v.n + 1 && w.T.Wf.stueck('flasche') === v.st - 1) || 'Würfe ' + w.T.Wf.z.wuerfe + ', Stück ' + w.T.Wf.stueck('flasche') };
// Nahkampf: ein Läufer vor der Figur, Blick auf ihn
const vor_ihm = w => { const r = neben(w); if (typeof r === 'string') return r; const q = w.T.F.lage(r.m); setz(w.W, q.x + 0.8, q.y); w.W.spieler.blick = Math.PI; return r; };
FALL.schlagen = { frei: true, vor: w => { const r = vor_ihm(w); return typeof r === 'string' ? r : { n: w.T.K.z.schlaege, t: w.T.K.z.treffer, m: r.m }; }, s: 0.4, folge: (w, v) => (w.T.K.z.schlaege === v.n + 1 && w.T.K.z.treffer === v.t + 1 && !!w.T.K.k.get(v.m.nr)) || 'Schläge ' + w.T.K.z.schlaege + ', Treffer ' + w.T.K.z.treffer };   // Treffer am Läufer vor der Figur (zweiter Prüfer M1b, Befund 12)
// Geldbörse: Läufer umhauen, bis eine fällt (Nahkampf boerse_p), dann daneben stellen
const boerse = w => { const K = w.T.K; for (let k = 0; k < 25 && !K.b.length; k++) { const r = vor_ihm(w); if (typeof r === 'string') return r; for (let i = 0; i < 40 && !K.liegt(r.m); i++) { const q = K.F.lage(r.m); setz(w.W, q.x + 0.8, q.y); w.W.spieler.blick = Math.PI; w.A.tue('schlagen'); w.W.laufe_echt(0.35); } w.W.laufe_echt(1); }
  const B = K.boersen()[0]; if (!B) return 'keine Börse gefallen'; setz(w.W, B.x + 0.5, B.y); return { b: bar(w.T) }; };
FALL.boerse_aufheben = { vor: boerse, folge: (w, v) => bar(w.T) > v.b || 'nichts aufgehoben' };
// Inventar C8: Baumarkt (offen), Sturmhaube
const bm = w => { const o = w.A.orte('ausruester').find(o => o.daten.sortiment.includes('sturmhaube') && w.T.I.offen(o.daten)); if (!o) return 'kein offener Laden mit Sturmhaube'; an(w, o); geld(w.T, 200); return { ziel: o.id }; };
const haube = w => { const r = bm(w); if (typeof r === 'string') return r; const e = w.A.tue('ausruestung', r.ziel, 'sturmhaube'); return e.ok ? r : 'kaufen: ' + e.grund; };
FALL.ausruestung = { vor: w => { const r = bm(w); return typeof r === 'string' ? r : Object.assign(r, { arg: 'sturmhaube' }); }, folge: w => w.T.I.hat('sturmhaube') || 'keine Sturmhaube' };
FALL.sturmhaube_auf = { vor: w => { const r = haube(w); return typeof r === 'string' ? r : {}; }, folge: w => w.T.I.vermummt() || 'nicht vermummt' };
FALL.sturmhaube_ab = { vor: w => { const r = haube(w); if (typeof r === 'string') return r; const e = w.A.tue('sturmhaube_auf'); return e.ok ? {} : 'auf: ' + e.grund; }, folge: w => !w.T.I.vermummt() || 'noch vermummt' };
const amVersteck = w => { const r = haube(w); if (typeof r === 'string') return r; const u = w.T.Q.unterschlupfe()[0]; setz(w.W, u.x, u.y); return { ziel: u.id, arg: 'sturmhaube' }; };
FALL.ablegen = { vor: amVersteck, folge: (w, v) => (!w.T.I.hat('sturmhaube') && w.T.I.lager(v.ziel).length === 1) || 'nicht abgelegt' };
FALL.holen = { vor: w => { const r = amVersteck(w); if (typeof r === 'string') return r; const e = w.A.tue('ablegen', r.ziel, 'sturmhaube'); return e.ok ? r : 'ablegen: ' + e.grund; }, folge: w => w.T.I.hat('sturmhaube') || 'nicht geholt' };
// Fälle mit Wagen (Lackieren, Reparieren, Tunen, Rennen): der eigene Wagen vom Händler, Figur sitzt drin
const imWagen = w => { const r = haendler(w); const e = w.A.tue('auto_kaufen', r.ziel, r.arg); if (!e.ok) return 'kaufen: ' + e.grund; const b = w.T.AH.besitz[0]; if (!w.T.AH.einsteigen && !b.w) return 'Wagen ohne Lage'; w.T.auto = b.w; return { w: b.w }; };
const zuWerkstatt = w => { const r = imWagen(w); if (typeof r === 'string') return r; const o = ort(w, 'werkstatt', o => offen(w, o)); an(w, o); r.w.x = w.W.spieler.x; r.w.y = w.W.spieler.y; r.w.v = 0; return Object.assign(r, { ziel: o.id }); };
FALL.lackieren = { vor: w => { const r = zuWerkstatt(w); if (typeof r === 'string') return r; geld(w.T, 3000); return Object.assign(r, { f: r.w.farbe }); }, s: 0.5, folge: w => (w.T.Q.drin && w.T.Q.drin.art === 'lackierer') || 'nicht beim Lackierer' };
FALL.reparieren = { vor: w => { const r = zuWerkstatt(w); if (typeof r === 'string') return r; r.w.zustand = 50; geld(w.T, 3000); return Object.assign(r, { n: w.T.SC.z.reparaturen }); }, folge: (w, v) => (w.T.SC.z.reparaturen === v.n + 1 && !!w.T.SC.rep) || 'keine Reparatur begonnen' };
FALL.tunen = { vor: w => { const r = imWagen(w); if (typeof r === 'string') return r; const o = ort(w, 'tuner'); an(w, o); r.w.x = w.W.spieler.x; r.w.y = w.W.spieler.y; geld(w.T, 20000); return { ziel: o.id, arg: 'motor', w: r.w }; }, folge: (w, v) => !!(v.w.tuning && v.w.tuning.motor) || 'nicht getunt' };
FALL.rennen_starten = { vor: w => { const r = imWagen(w); if (typeof r === 'string') return r; w.W.uhr.stelle(23); const t = ort(w, 'treff'); an(w, t); r.w.x = t.pk[0][0]; r.w.y = t.pk[0][1]; r.w.v = 0; geld(w.T, 2000); return { ziel: t.id }; }, folge: w => !!w.T.RN.phase || 'kein Rennen' };

// ---------- A2 / A3 ----------
const A2 = 'A2 Jede Handlung wirkt', A3 = 'A3 Ereignis kommt an';
const gebaut = HL.filter(x => typeof x.tue === 'function');
const weichListe = [];
if (lauf('A2') || lauf('A3')) {
  for (const x of gebaut) {
    if (FAELLE && !FAELLE.has(x.id)) continue;
    if (x.paket === 'K1' && !BASIS_GEPRUEFT()) { pruef(A2, false, x.id + ': test/k3-basis.cjs nicht grün'); continue; }
    if (x.paket === 'K1') { pruef(A2, true, x.id + ': Wirkung in test/k3-basis.cjs BA3–BA8 (MH-M K1)'); continue; }
    if (x.paket === 'K2') { pruef(A2, GH_GEPRUEFT(), x.id + ': Wirkung in test/k3-growhaus.cjs GH2–GH10 (MH-M K2)'); continue; }
    if (x.paket === 'K3') { pruef(A2, BAU_GEPRUEFT(), x.id + ': Wirkung in test/k3-bauen.cjs BU2–BU11 (MH-M K3)'); continue; }
    const F = FALL[x.id]; if (!F) { pruef(A2, false, x.id + ': kein Fall in der Prüfung'); continue; }
    let w; try { w = welt(); } catch (e) { pruef(A2, false, x.id + ': Welt baut nicht: ' + e.message); continue; }
    let v, e;
    try { v = F.vor(w); } catch (er) { v = 'Vorbereitung bricht ab: ' + er.message; }
    if (typeof v === 'string') { pruef(A2, false, x.id + ': ' + v); continue; }
    const vorZ = Object.assign({}, w.W.ereignisse.zaehler);
    try { e = tue(w, x.id, v); for (let i = 0; i < 15 && !e.ok && F.nochmal && F.nochmal === e.grund; i++) { w.W.laufe_echt(2); e = tue(w, x.id, v); } } catch (er) { pruef(A2, false, x.id + ': tue bricht ab: ' + er.message); continue; }
    if (!e.ok && F.weich && e.grund === F.weich) { weichListe.push(x.id + ' (' + e.grund + ')'); pruef(A2, true, x.id + ': Kern sagt „' + e.grund + '“ – Lage des Falls (zählt, Liste unten)'); }
    else if (!e.ok) { pruef(A2, false, x.id + ': nicht gelungen, Kern: ' + e.grund); continue; }
    else {
      w.W.laufe_echt(F.s ?? 0.1); w.W.schritt();
      let f; try { f = F.folge(w, v); } catch (er) { f = 'Folge bricht ab: ' + er.message; }
      pruef(A2, f === true, x.id + (f === true ? ': ok, Folge gemessen' : ': Folge fehlt – ' + f));
      if (x.ev.length && lauf('A3')) { const neu = x.ev.filter(a => (w.W.ereignisse.zaehler[a] || 0) > (vorZ[a] || 0)); pruef(A3, neu.length === x.ev.length, x.id + ': Ereignisse ' + x.ev.join(',') + ' → ' + (neu.join(',') || 'keins')); }
    }
    // im Fahrzeug, drinnen: nur die Handlungen dieser Lage werden angeboten
    if (e.ok && ['bus_einsteigen', 'tram_einsteigen', 'taxi_einsteigen', 'untertauchen'].includes(x.id)) {
      const lage = { bus_einsteigen: ['fahrt_bus'], tram_einsteigen: ['fahrt_tram'], taxi_einsteigen: ['fahrt_taxi'], untertauchen: ['drin'] }[x.id];
      // alle Handlungen einzeln fragen, nicht nur die ersten 12 der Liste (Befund 09.12., 04:00: Gegenproben „Fahrt/drinnen übersehen“ blieben grün)
      const fremd = () => AK3.HANDLUNGEN.filter(y => y.tue && !lage.includes(y.wo) && y.wo !== 'ueberall' && !(x.id === 'untertauchen' && y.drin_ok) && w.A.ziele(w.A.je.get(y.id)).length).map(y => y.id);
      const f1 = fremd(); pruef(A2, !f1.length, x.id + ': danach angeboten ' + (f1.length ? 'auch ' + f1.join(',') : 'nur ' + lage));
      // dieselbe Lage, die Figur aber an einem Laden (nur die Stelle verschoben, die Lage bleibt): Orte draußen dürfen trotzdem nicht erscheinen
      const sx = w.W.spieler.x, sy = w.W.spieler.y, Lo = w.A.orte('laden').find(o => AK3.HANDLUNGEN.some(y => y.tue && y.wo === 'laden' && (!y.filter || y.filter(o, w.T, w.D)))); setz(w.W, Lo.pk[0][0], Lo.pk[0][1]);
      const f2 = fremd(); pruef(A2, !f2.length, x.id + ': am Laden ' + Lo.id + ' angeboten ' + (f2.length ? 'auch ' + f2.join(',') : 'nur ' + lage)); setz(w.W, sx, sy);
    }
    // Gegenlage: weit weg von jedem Ort (Ort-Handlungen) bzw. ohne Bedingung → darf nicht gelingen
    if (x.wo === 'ueberall' && !F.frei) {
      const g = welt(); weit(g); if (F.gegen) F.gegen(g); const r = g.A.tue(x.id, null, v.arg); pruef(A2, !r.ok, x.id + ': Gegenlage frische Welt ohne Vorbereitung → ' + (r.ok ? 'GELUNGEN (falsch)' : r.grund));
    }
    if (!['ueberall', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam'].includes(x.wo)) {
      const g = welt(); weit(g); const r = g.A.tue(x.id, v.ziel, v.arg); pruef(A2, !r.ok, x.id + ': Gegenlage weit weg → ' + (r.ok ? 'GELUNGEN (falsch)' : r.grund));
      // derselbe Aufruf direkt am Kern (an der Schicht vorbei): auch der Kern muss weit weg ablehnen (zweiter Prüfer, Befund 19)
      const g2 = welt(); if (x.wo === 'person') { const v2 = vorS(F, g2), m = g2.A.person(); if (m) { weit(g2); const k = AK3.form(x.tue(g2.T, m, typeof v2 === 'object' ? v2.arg : v.arg)); pruef(A2, !k.ok, x.id + ': Kern weit weg → ' + (k.ok ? 'GELUNGEN (falsch)' : k.grund)); } } else { const v2 = F.vor(g2); weit(g2); if (g2.T.auto && g2.T.auto.x !== undefined) { g2.T.auto.x = -5000; g2.T.auto.y = -5000; } const k = AK3.form(x.tue(g2.T, typeof v2 === 'object' ? v2.ziel : v.ziel, typeof v2 === 'object' ? v2.arg : v.arg)); pruef(A2, !k.ok, x.id + ': Kern weit weg → ' + (k.ok ? 'GELUNGEN (falsch)' : k.grund)); }
    } else if (x.wo !== 'ueberall') {
      const g = welt(); const r = g.A.tue(x.id, null, v.arg); pruef(A2, !r.ok && r.grund === 'nicht_hier', x.id + ': Gegenlage ohne ' + x.wo + ' → ' + (r.ok ? 'GELUNGEN (falsch)' : r.grund));
    }
  }
}

// ---------- A4 Angebot = Kern ----------
const DIST = ['kein_haendler', 'kein_laden', 'keine_boerse', 'keine_ablage', 'zu_weit', 'keine_tuer', 'kein_ort', 'nichts_hier', 'kein_halt', 'nicht_moeglich', 'kein_offener_laden', 'keine_offene_werkstatt', 'kein_taxi', 'keine_zelle', 'kein_angebot'];   // kein_angebot: die Schicht bietet etwas an, das der Kern nicht hat (Befund 09.12., 04:25)
// Werte, mit denen A4 den Kern bis zur Abstandsprüfung bringt (sonst lehnt er vorher aus anderem Grund ab)
const WAGEN = new Set(['rennen_starten', 'reparieren', 'auto_kaufen', 'auto_holen', 'tunen']);
// M1b (zweiter Prüfer, Befunde 7–9): Radius aus dem Kern, Orte aus den Daten, nur offene Läden (wie der Kern), Argument je Ort aus seinem Sortiment – nichts aus der geprüften Zeile
const KR_M1B = { essen: T => T.L.R.laden_m, krankenhaus: T => T.L.R.laden_m, verband: T => T.L.R.laden_m, waffe_kaufen: T => T.Sw.R.haendler_m, munition_kaufen: T => T.Sw.R.haendler_m,
  wurf_kaufen: T => T.Wf.R.laden_m, ausruestung: T => T.I.R.laden_m, ablegen: T => T.I.R.ablage_m, holen: T => T.I.R.ablage_m, boerse_aufheben: T => T.K.R.aufheben_m };
const pk1 = l => ({ id: l.id, pk: [[l.x, l.y]], d: l });
const ORTE_M1B = { krankenhaus: w => [pk1(w.D.k3lb.krankenhaus)], apotheke: w => w.D.k3lb.apotheken.filter(l => w.T.L.offen(l.auf)).map(pk1), imbiss: w => w.D.k3lb.essen.filter(l => w.T.L.offen(l.auf)).map(pk1),
  waffenhaendler: w => w.D.k3sw.haendler.filter(h => w.T.Sw.offen(h)).map(pk1), wurfladen: w => w.D.k3wf.laeden.filter(h => w.T.Wf.offen(h)).map(pk1), ausruester: w => w.D.k3iv.laeden.filter(h => w.T.I.offen(h)).map(pk1) };
const ARG_ORT = { wurf_kaufen: o => o.d.sortiment[0], ausruestung: o => o.d.sortiment[0] };
const NICHT_BEIDE = ['kein_offener_laden'];   // eine Zeitfrage ist kein Ortsgrund (Befund 11)
let beideSumme = 0;
const ARG0 = { abheben: pf(10), einzahlen: pf(10), ins_versteck: pf(10), aus_versteck: pf(10), waschen: pf(10), fach_einlegen: pf(10), fach_heraus: pf(10) };
if (lauf('A4')) {
  const P = 'A4 Angebot = Kern';
  for (const x of gebaut) {
    if (!x.r || x.wo === 'taxi') continue;
    if (x.paket === 'K1') { pruef(P, BASIS_GEPRUEFT(), x.id + ': Ort und Rand in test/k3-basis.cjs BA1/BA8 (MH-M K1)'); continue; }
    if (x.paket === 'K3') { pruef(P, BAU_GEPRUEFT(), x.id + ': Ort und Rand in test/k3-bauen.cjs BU1–BU4/BU8/BU11 (MH-M K3)'); continue; }
    if (x.paket === 'K2') { pruef(P, GH_GEPRUEFT(), x.id + ': Ort und Rand in test/k3-growhaus.cjs GH1/GH2/GH6/GH10 (MH-M K2)'); continue; }   // Taxi: kein Ort, sondern ein haltendes Taxi (A2 taxi_einsteigen)
    let w = welt();
    // Wagen-Handlungen nach den Kernen (rennen.wo, autohaendler.wo, schaden.lage messen vom Wagen), nicht nach der Zeile – sonst prüft die Zeile sich selbst (Befund 09.12., 04:30: Gegenprobe „Tuner von der Figur“ blieb grün)
    const wagen = WAGEN.has(x.id), m1b = KR_M1B[x.id];
    const orte = w => m1b && ORTE_M1B[x.wo] ? ORTE_M1B[x.wo](w) : x.wo === 'unterschlupf' ? w.T.Q.unterschlupfe().map(u => ({ id: u.id, pk: [[u.x, u.y]] })) : x.wo === 'boerse' ? (w.T.K ? w.T.K.boersen().map(q => ({ id: q.topf, pk: [[q.x, q.y]] })) : []) : w.A.orte(x.wo).filter(o => !x.filter || x.filter(o, w.T, w.D));   // Börsen: beim Kern gefragt (M1b), nicht über die Schicht
    // Orte, die erst durch einen Zustand passen (eigene Wohnung, Stelle, Schutzgeld): Lage aus dem Fall herstellen
    let v0 = null;
    const bereit = w => { const v = vorS(FALL[x.id], w); if (m1b && typeof v === 'object') geld(w.T, 5000); return v; };   // M1b: immer der Zustand des Falls (verletzt, Waffe, Ding dabei), dazu Geld
    if ((wagen || m1b || !orte(w).length) && FALL[x.id]) { const v = bereit(w); v0 = v; if (typeof v === 'string') { pruef(P, false, x.id + ': Lage für A4 nicht herstellbar – ' + v); continue; } }
    const liste = orte(w);
    if (!liste.length) { pruef(P, false, x.id + ': keine Orte (' + x.wo + ')'); continue; }
    const r = m1b ? m1b(w.T) : x.r(w.T); let n = 0; const beide = [];
    for (const o of liste.slice(0, 4)) {
      const p = o.pk[o.pk.length - 1], q = o.pk[0], dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy), ux = l > 0.01 ? dx / l : 1, uy = l > 0.01 ? dy / l : 0;   // ein Punkt: nach Osten (Befund 09.12., 03:30: „|| 1“ machte die Richtung 0 – innen und außen lagen auf dem Punkt)
      // innen: am Rand (r − 0,05 m) vom äußeren Punkt weg; angeboten, und der Kern sagt nicht „zu weit“
      // Wagen-Handlungen: der Kern misst vom Wagen – den Wagen an die Stelle, die Figur 60 m daneben (so fällt auf, wenn die Schicht von der Figur misst)
      const hin = (xx, yy) => { if (wagen && w.T.auto) { w.T.auto.x = xx; w.T.auto.y = yy; w.T.auto.v = 0; setz(w.W, xx + 60, yy + 60); } else setz(w.W, xx, yy); };
      hin(p[0] + ux * (r - 0.05), p[1] + uy * (r - 0.05));
      const Z = w.A.ziele(x).map(z => z.id);
      // nicht angeboten: nur richtig, wenn auch der Kern dort ablehnt (Wand dazwischen, zu) – sichtbar gezählt (LM8); sonst rot
      if (!Z.includes(o.id)) { const k = AK3.form(x.tue(w.T, o.id, ARG_ORT[x.id] ? ARG_ORT[x.id](o) : x.id in ARG0 ? ARG0[x.id] : (v0 && typeof v0 === 'object' ? v0.arg : undefined)));
        if (!k.ok && DIST.includes(k.grund) && !NICHT_BEIDE.includes(k.grund)) { beide.push(o.id + ' (' + k.grund + ')'); beideSumme++; continue; }
        pruef(P, false, x.id + ' ' + o.id + ': am Rand innen nicht angeboten, Kern ' + (k.ok ? 'führt aus' : 'sagt „' + k.grund + '“')); if (k.ok) w = welt(); continue; }
      // und in der sichtbaren Liste (höchstens liste_max): verdrängt nur von anderen Orts- oder Lage-Handlungen, nie von „überall“
      { const L = w.A.angebote(); if (!L.some(a => a.h === x.id) && !(L.length >= w.A.R.liste_max && L.every(a => a.rang < 2))) pruef(P, false, x.id + ' ' + o.id + ': im Radius, aber nicht in der Liste (' + L.map(a => a.h).join(',') + ')'); }
      const roh = x.tue(w.T, o.id, ARG_ORT[x.id] ? ARG_ORT[x.id](o) : x.id in ARG0 ? ARG0[x.id] : (v0 && typeof v0 === 'object' ? v0.arg : undefined)); const e = AK3.form(roh);
      // gelungen: der Zustand hat sich geändert (drinnen, gekauft …) – für den Außen-Fall und den nächsten Ort eine frische Welt in derselben Lage
      if (e.ok) { w = welt(); if ((wagen || m1b || !orte(w).length) && FALL[x.id]) v0 = bereit(w); }
      if (!e.ok && DIST.includes(e.grund)) pruef(P, false, x.id + ' ' + o.id + ': angeboten, Kern sagt „' + e.grund + '“');
      // außen: 1 m über dem Rand, weg von allen Punkten des Orts
      hin(p[0] + ux * (r + 1), p[1] + uy * (r + 1));
      const mp = wagen && w.T.auto ? w.T.auto : w.W.spieler;   // Messpunkt des Kerns (Wagen-Handlungen: der Wagen)
      const fern = o.pk.every(k => Math.hypot(k[0] - mp.x, k[1] - mp.y) > r);
      if (fern && w.A.ziele(x).some(z => z.id === o.id)) pruef(P, false, x.id + ' ' + o.id + ': außen angeboten');
      // außen am Kern: lehnt er nicht ab, ist die Schicht strenger als der Kern (zweiter Prüfer, Befund 20) – nur wenn kein anderer Ort derselben Art in Reichweite liegt
      if (fern && !w.A.ziele(x).length) { const k = AK3.form(x.tue(w.T, o.id, ARG_ORT[x.id] ? ARG_ORT[x.id](o) : x.id in ARG0 ? ARG0[x.id] : (v0 && typeof v0 === 'object' ? v0.arg : undefined))); if (k.ok) { pruef(P, false, x.id + ' ' + o.id + ': außen nicht angeboten, aber der Kern führt aus'); w = welt(); if ((wagen || m1b || !orte(w).length) && FALL[x.id]) v0 = bereit(w); } }
      n++;
    }
    pruef(P, n > 0 && n >= beide.length, x.id + ': ' + n + ' Orte am Rand geprüft (r = ' + r + ' m)' + (beide.length ? '; am Rand von Schicht und Kern abgelehnt: ' + beide.join(', ') : ''));
  }
  pruef(P, true, 'Am Rand von Schicht und Kern zugleich abgelehnt (Wand), zusammen: ' + beideSumme);
  // Personen: Kontaktabstand von Leute II
  // ein Läufer, neben dem im Umkreis von 2·Kontakt + 5 m kein anderer steht – sonst misst „außen“ den Nachbarn (Befund 09.12., 04:20: Gegenprobe „Person zu weit“ blieb grün)
  const w = welt(); an(w, ort(w, 'halt_bus')); w.W.laufe_echt(8); const rk = w.T.N2.R.kontakt_m, L0 = w.T.F.leute.map(mm => [mm, w.T.N2.lage0(mm)]);
  const frei = L0.find(([mm, q]) => L0.every(([m2, q2]) => m2 === mm || Math.hypot(q2.x - q.x, q2.y - q.y) > 2 * rk + 5));
  if (!frei) pruef(P, false, 'Person: kein einzeln stehender Läufer gefunden (' + L0.length + ' Läufer)');
  else {
    const [m, q] = frei;
    setz(w.W, q.x + rk - 0.05, q.y); const pi = w.A.person(); pruef(P, pi === m && w.T.N2._nah(pi), 'Person am Rand innen: ' + (pi === m ? 'angeboten, Kern nah' : pi ? 'ein anderer angeboten' : 'nicht angeboten'));
    setz(w.W, q.x + rk + 1, q.y); const pa = w.A.person(); pruef(P, !pa, 'Person 1 m außen: ' + (pa ? 'angeboten (Kern ' + (w.T.N2._nah(pa) ? 'nah' : 'NICHT nah') + ')' : 'nicht angeboten') + ', Läufer Nr. ' + m.nr);
  }
}


// ---------- A8 Zusammenspiel Kampf (M1b): Schlagen über die Schicht wirkt auf Crews und Szenen ----------
if (lauf('A8')) {
  const P = 'A8 Zusammenspiel Kampf';
  try {
  // Crews: Schlag auf ein Mitglied → Respekt seiner Crew sinkt (crews.js respekt.schlag), Ereignis crew_respekt
  { const w = welt(); let m = null;
    for (const h of w.A.orte('halt_bus')) { an(w, h); w.W.laufe_echt(4); m = w.T.F.leute.find(x => w.T.C.mitglied(x) && !w.T.K.liegt(x)); if (m) break; }
    if (!m) pruef(P, false, 'Crews: kein Mitglied an einem Bushalt gefunden');
    else { const c = w.T.C.mitglied(m).crew, r0 = w.T.C.respekt(c), z0 = w.W.ereignisse.zaehler.crew_respekt || 0, q = w.T.F.lage(m); setz(w.W, q.x + 0.8, q.y); w.W.spieler.blick = Math.PI;
      const e = w.A.tue('schlagen'); w.W.laufe_echt(1);
      pruef(P, e.ok && e.roh && e.roh.treffer !== false && w.T.C.respekt(c) < r0 && (w.W.ereignisse.zaehler.crew_respekt || 0) > z0, 'Crews: Schlag auf Mitglied Nr. ' + m.nr + ' (' + c + ') → ' + (e.ok ? (e.roh.treffer === false ? 'kein Treffer' : 'Respekt ' + r0 + ' → ' + w.T.C.respekt(c)) : e.grund)); } }
  // Szenen: eine laufende Prügelei, die Figur schlägt einen Beteiligten → die Szene endet als gestört (szenen.js)
  { const w = welt(); let e0 = null;
    for (const h of w.A.orte('halt_bus')) { an(w, h); w.W.laufe_echt(4); e0 = w.T.Z.starte('pruegelei'); if (e0 && e0.ok) break; }
    if (!e0 || !e0.ok) pruef(P, false, 'Szenen: keine Prügelei startbar (' + (e0 && e0.grund) + ')');
    else { const S = w.T.Z.szene, a = w.T.Z.finde(S.a ?? S.t ?? (S.leute && S.leute[0])); w.W.laufe_echt(0.5);
      if (!a) pruef(P, false, 'Szenen: Beteiligter nicht gefunden (' + JSON.stringify(Object.keys(S)) + ')');
      else { const g0 = w.T.Z.z.gestoert, q = w.T.F.lage(a); setz(w.W, q.x + 0.8, q.y); w.W.spieler.blick = Math.PI; const e = w.A.tue('schlagen'); w.W.laufe_echt(1);
        pruef(P, e.ok && !w.T.Z.szene && w.T.Z.z.gestoert > g0, 'Szenen: Schlag auf Nr. ' + a.nr + ' → ' + (e.ok ? (w.T.Z.szene ? 'Szene läuft weiter' : 'Szene beendet, gestört ' + g0 + ' → ' + w.T.Z.z.gestoert) : e.grund)); } } }
  // Leben: Treffer der Polizei/Gegner sind nicht Teil der Schicht; hier: nach dem Krankenhaus ist Schlagen wieder möglich (Leben sperrt im Krankenhaus)
  { const w = welt(); w.T.L.tod('schlag'); const e = w.A.tue('schlagen'); pruef(P, !e.ok && e.grund === 'krankenhaus', 'Leben: im Krankenhaus (nach Tod) schlagen → ' + (e.ok ? 'GELUNGEN (falsch)' : e.grund));
    w.T.L.entlasse(); w.W.laufe_echt(1); const e2 = w.A.tue('schlagen'); pruef(P, e2.ok, 'Leben: nach der Entlassung schlagen → ' + (e2.ok ? 'geht' : e2.grund)); }
  // Verknüpfung wie die Seite (Befund 2): jeder Kern da, und die Mäntel der verknuepfe()-Aufrufe wirken
  { const w = welt(), T = w.T; const fehlt = ['L', 'K', 'Sw', 'KR', 'C', 'Z', 'I', 'Wf', 'E'].filter(k => !T[k]); pruef(P, !fehlt.length, 'Kerne der Spur C in der Welt: ' + (fehlt.length ? 'fehlen ' + fehlt : 'alle 9'));
    if (!fehlt.length) {
      // Wurf zählt ins Gewicht des Inventars (wurf verknuepfe mit I)
      const g0 = T.I.gramm(); T.Wf.gib('flasche', 2); pruef(P, T.I.gramm() === g0 + 2 * Math.round(T.Wf.R.waffen.flasche.kg * 1000), 'Inventar zählt Wurfwaffen: ' + g0 + ' → ' + T.I.gramm() + ' g');
      // Inventar legt die Gewichtsgrenze um Schuss.kaufe (inventar verknuepfe mit S): voll beladen → zu_schwer
      const o = w.A.orte('waffenhaendler').find(q => T.Sw.offen(q.daten)); an(w, o); geld(T, 5000); T.I.getragen.push({ d: 'beute', art: 'test', kg: (T.I.R.max_kg * 1000 - T.I.gramm()) / 1000 - 1, wert_pf: 100 });   /* bis 1 kg unter die Grenze beladen */ const k = T.Sw.kaufe('flinte'); pruef(P, !k.ok && k.grund === 'zu_schwer', 'Schuss.kaufe mit Gewichtsgrenze: ' + (k.ok ? 'GEKAUFT (falsch)' : k.grund));
      // Polizei II zieht das Inventar ein (Q.taschen), Polizei I sieht „vermummt“ (P.merkmale), NPC I schweigt bei Liegenden (Kampfreaktion)
      pruef(P, typeof T.Q.taschen === 'function', 'Polizei II zieht das Inventar ein: ' + typeof T.Q.taschen);
      pruef(P, T.KR && T.N.o.schweigt && /liegt/.test(String(T.N.o.schweigt)), 'Kampfreaktion: Liegende schweigen (NPC I)');
      pruef(P, T.E.o ? true : !!T.E, 'Ermittlung angehängt');
    } }
  } catch (er) { pruef(P, false, 'bricht ab: ' + er.message); }   // ein fehlender Kern ist ein Befund, kein Absturz (LM10)
}

// ---------- A5 Keine Knöpfe, keine Seite; A6 Geld nur über Kerne (statisch) ----------
const QT = fs.readFileSync(path.join(DIR, 'aktionen.js'), 'utf8').split('\n').filter(z => !/^\s*\/\//.test(z)).join('\n');
if (lauf('A5')) { const v = ['document', 'querySelector', 'click(', 'innerHTML', 'getElementById', 'Knopf', 'button', '__'].filter(s => QT.includes(s)); pruef('A5 Keine Knöpfe', !v.length, 'Seitenzugriffe: ' + (v.join(', ') || 'keine')); }
if (lauf('A6')) {
  const v = ['.buche(', '.schoepfe(', '.vernichte(', '.bezahle(', '.wasche(', 'Math.random'].filter(s => QT.includes(s)); pruef('A6 Geld nur über Kerne', !v.length, 'Buchungen/Zufall in aktionen.js: ' + (v.join(', ') || 'keine'));
  const w = welt(); const v0 = FALL.ins_versteck.vor(w); w.A.tue('ins_versteck', v0.ziel, v0.arg); w.W.laufe_echt(1); const p = w.T.G.pruefe(); const bad = Object.entries(p).filter(([k, n]) => n);
  pruef('A6 Geld nur über Kerne', !bad.length, 'G.pruefe() nach Handlungen: ' + (bad.length ? JSON.stringify(bad) : 'alles 0'));
}
// ---------- A7 Gleichlauf ----------
if (lauf('A7')) {
  const folge = w => { const r = []; for (const id of ['ins_versteck', 'kleidung_kaufen', 'ansprechen', 'bedrohen', 'taxi_winken']) { const F = FALL[id]; const v = F.vor(w); if (typeof v === 'string') { r.push(v); continue; } r.push(JSON.stringify(AK3.form(w.A.tue(id, v.ziel, v.arg)))); w.W.laufe_echt(2); } return r.join('|') + '#' + w.W.pruefsumme(); };
  const a = folge(welt()), b = folge(welt()); pruef('A7 Gleichlauf', a === b, a === b ? 'gleich (' + a.split('#')[1] + ')' : 'verschieden:\n' + a + '\n' + b);
}

// ---------- Ausgabe ----------
let gruen = 0;
for (const p of PRUEF) { const ok = erg.get(p); if (ok === undefined) { log('  – ' + p + ' (nicht gelaufen)'); continue; } if (ok) gruen++; log((ok ? '  ✓ ' : '  ✗ ') + p); for (const b of (beleg[p] || [])) if (!MUT || !ok) log('      ' + b); }
if (weichListe.length) log('Fälle, in denen der Kern aus der Lage des Falls nein sagte (zählen als gelungen, prüfen): ' + weichListe.join(', '));
if (MUT) { const rot = PRUEF.filter(p => erg.get(p) === false); console.log('ROT: ' + rot.join('; ')); process.exit(0); }
const n = PRUEF.filter(p => erg.has(p)).length;
console.log('ERGEBNIS: ' + gruen + ' von ' + n + ' Prüfungen grün');
// ---------- Gegenproben ----------
if (!OHNE) {
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'k3-aktionen-mutationen.cjs')], { stdio: 'inherit' }); process.exit(gruen === n && r.status === 0 ? 0 : 1);
}
process.exit(gruen === n ? 0 : 1);
