"""Grundstücks-Editor für Karte 3 (Auftrag 2026-11-17-1505, Wortlaut: „Mach mir bitte jetzt sofort das tool mit allen nötigen änderungen, sodass ich
einfach grundstückslinien löschen und selbst einzeichnen kann.“).

Baut eine einzelne HTML-Datei (offline, nichts geht online): die Blöcke und Grundstückslinien aus art/karte3/geo/stand-l2.json, darüber die Linien
von Hand aus art/karte3/geo/hand.json. Im Editor: Linien anklicken und löschen, neue Linien einzeichnen (Fangen an Ecken, Linien und Blockrand;
Shift = rechtwinklig zur Kante, an der die Linie beginnt), rückgängig, Block zurücksetzen, Speichern als grundstuecke-hand.json.
Die gespeicherte Datei übernimmt tools/karte3/hand_uebernehmen.py in die Karte (Generator teilt diese Blöcke dann nicht mehr selbst).
Aufruf: python3 tools/karte3/hand_editor.py [--aus dist/grundstuecke-editor.html]"""
import json, os, sys
import shapely, shapely.ops
from shapely.geometry import Point, LineString
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo_teilung as GT

def r2(ps):
    """Vielecke [[außen, Löcher …], …] auf 1 cm gerundet."""
    return [[[[round(x, 2), round(y, 2)] for x, y in ring] for ring in poly] for poly in ps]

def daten(stand='art/karte3/geo/stand-l2.json', hand='art/karte3/geo/hand.json', karte='art/karte3/l3/karte.json'):
    D = json.load(open(stand)); K = json.load(open(karte))
    H = json.load(open(hand))['bloecke'] if os.path.exists(hand) else {}
    NZ = {u['code']: u for u in K['nutzungen']}
    BL = []; polys = []
    for b in D['bloecke']:
        P = GT.vv(b['p']); polys.append(P); c = P.centroid
        BL.append(dict(id=b['id'], nutzung=b['nutzung'], nn=NZ.get(b['nutzung'], {}).get('n', str(b['nutzung'])), viertel=b.get('viertel', ''),
                       platz=bool(b.get('platz')), p=r2(b['p']), flaeche=round(P.area, 2), mitte=[round(c.x, 3), round(c.y, 3)], linien=[], hand=False))
    # Linien je Block aus den Grundstücksgrenzen selbst (nicht aus D['linien']: die sind auf 5 cm gerundet und 5 cm vor dem Rand abgeschnitten;
    # Messung 17.11.: in 2 von 296 Blöcken schlossen sie zwei Grundstücke nicht voneinander ab)
    gs = {}
    for g in D['grundstuecke']: gs.setdefault(g['block'], []).append(GT.vv(g['p']))
    hofgen = {}
    for g in D['grundstuecke']:
        if g['art'] == 'hof': q = GT.vv(g['p']).representative_point(); hofgen.setdefault(g['block'], []).append([round(q.x, 2), round(q.y, 2)])
    for bid, ps in D.get('hand_generator', {}).items():   # Blöcke von Hand: Teilung des Generators (Prüfer 1505, Befund 1); alte Form nur Vielecke
        gs[int(bid)] = [GT.vv(q['p'] if isinstance(q, dict) else q) for q in ps]
        hofgen[int(bid)] = [[round(r.x, 2), round(r.y, 2)] for q in ps if isinstance(q, dict) and q.get('art') == 'hof' for r in [GT.vv(q['p']).representative_point()]]
    for b, P in zip(BL, polys):
        G = gs.get(b['id'], [])
        if len(G) < 2: continue
        L = shapely.union_all([q.boundary for q in G]).difference(P.boundary.buffer(.01))
        L = shapely.ops.linemerge(L) if not L.is_empty and L.geom_type not in ('LineString',) else L
        for l in ([L] if L.geom_type == 'LineString' else [g for g in getattr(L, 'geoms', []) if g.geom_type == 'LineString']):
            c = list(l.coords)
            b['linien'] += [[round(x1, 2), round(y1, 2), round(x2, 2), round(y2, 2)] for (x1, y1), (x2, y2) in zip(c, c[1:]) if ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** .5 > .02]
    Z, _ = GT.zugang(K, D); ZB = Z.buffer(GT.AN); shapely.prepare(ZB)
    for b, P in zip(BL, polys):                                  # Blockrand an der Straße: nur dort gibt es Durchfahrten (Prüfer 1539, Befund 4)
        b['strasse'] = [[round(e['a'][0], 2), round(e['a'][1], 2), round(e['b'][0], 2), round(e['b'][1], 2)] for Q in GT._teile(P) for e in GT.kanten(Q, ZB) if e['strasse'] and e['L'] > .3]
    for b in BL:
        b['gen'] = b['linien']                                   # Stand des Generators (für „Block zurücksetzen“)
        b['hofgen'] = hofgen.get(b['id'], []); b['hoefe'] = [p[:] for p in b['hofgen']]; b['durchfahrten'] = []
        h = H.get(str(b['id']))
        if h is not None: b['linien'] = h['linien']; b['hand'] = True; b['hoefe'] = h.get('hoefe', []); b['durchfahrten'] = h.get('durchfahrten', [])
    strassen = [dict(n=s['n'], p=s['p'], kl=s['kl']) for s in K['strassen'] if s.get('n') and len(s['p']) >= 2 and s['kl'] not in ('weg',)]
    return dict(bloecke=BL, strassenraum=r2(D['strassenraum']), wasser=r2(D.get('wasser', [])), bahn=r2(D.get('bahn', [])), gruen=r2(D.get('gruen', [])),
                strassen=strassen, groesse=2304)

SEITE = r'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>THE BLOCK – Grundstücks-Editor (Karte 3)</title>
<style>
html,body{margin:0;height:100%;overflow:hidden;font:14px/1.35 Georgia,serif;background:#8a8a8a;color:#222}
#c{position:absolute;inset:0;cursor:crosshair}
.box{position:absolute;background:#efe6d4;border:2px solid #333;padding:8px 10px;box-shadow:2px 2px 0 rgba(0,0,0,.25)}
#leiste{left:10px;top:10px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 360px)}
#leiste button{font:inherit;padding:4px 9px;border:2px solid #333;background:#fff;cursor:pointer}
#leiste button.an{background:#222;color:#fff}
#leiste input{font:inherit;width:120px;padding:3px}
#info{right:10px;top:10px;width:300px;pointer-events:none}
#hilfe{left:10px;bottom:10px;max-width:620px;font-size:13px;pointer-events:none}
#meldung{left:50%;top:60px;transform:translateX(-50%);display:none;background:#fff3b0}
b{font-weight:bold}.warn{color:#a00}
</style></head><body>
<canvas id="c"></canvas>
<div id="leiste" class="box">
 <b>Grundstücke</b>
 <button id="mAus" class="an" title="Taste 1">1 · Auswählen / Löschen</button>
 <button id="mZei" title="Taste 2">2 · Zeichnen</button>
 <button id="mHof" title="Taste 3">3 · Hof</button>
 <button id="mDf" title="Taste 4">4 · Durchfahrt</button>
 <button id="bLoe" title="Entf">Linie löschen</button>
 <button id="bUnd" title="Strg+Z">↶ Rückgängig</button>
 <button id="bWie" title="Strg+Y">↷ Wieder</button>
 <button id="bRes">Block zurücksetzen</button>
 <button id="bSpe"><b>Speichern</b></button>
 <button id="bLad">Laden …</button><input type="file" id="datei" accept=".json" style="display:none">
 <input id="suche" placeholder="Block-Nr. oder Feld x,z" title="z. B. 212 oder 327,618 (Feld wie im Spiel), Enter">
</div>
<div id="info" class="box"></div>
<div id="hilfe" class="box">
 <b>Auswählen (1):</b> Linie anklicken → <b>Entf</b> löscht sie bis zur nächsten Abzweigung (an Kreuzungen mehrmals klicken). Klick in einen Block zeigt ihn rechts.
 <b>Zeichnen (2):</b> Punkte anklicken; die Linie endet von selbst, wenn sie auf eine andere Linie oder den Blockrand trifft (<b>Enter</b> beendet frei, <b>Esc</b> bricht ab).
 Fangen an Ecken, Linien und Blockrand (orange Punkt); <b>Shift</b> = rechtwinklig zur Kante, an der die Linie beginnt; <b>Alt</b> = ohne Fangen.
 <b>Hof (3):</b> in ein Grundstück klicken → es wird Hof (grüner Punkt, kein Haus); nochmal klicken entfernt. <b>Durchfahrt (4):</b> auf den Blockrand an der Straße klicken. <b>Blau</b> = Hoftor (der Hof liegt selbst an der Straße, Tor in der Mauer), <b>braun</b> = Durchfahrt durchs Nachbarhaus in den Hof, <b>rot</b> = führt zu keinem Hof. Höfe sind grün; <b>rote Fläche</b> = Grundstück ohne Straße (als Hof markieren oder Linie löschen). Ein Hof braucht Front ab 6 m an der Straße oder eine Durchfahrt.
 <b>Mausrad</b> zoomt, <b>ziehen</b> verschiebt. <b>Strg+Z</b> rückgängig. Bläulich = von Hand geändert. Rote Punkte = Linienende, das nirgends anschließt.
 <b>H</b> blendet diese Hilfe aus. Fertig? <b>Speichern</b> lädt <i>grundstuecke-hand.json</i> herunter – die Datei an Claude schicken.
</div>
<div id="meldung" class="box"></div>
<script>
const D = __DATEN__;
const cv = document.getElementById('c'), cx = cv.getContext('2d');
let W = 0, H = 0, dpr = window.devicePixelRatio || 1;
const V = { s: 0.35, ox: 0, oy: 0 };                       // Bildpunkte je Meter, Welt-Ecke oben links
const B = D.bloecke; const BI = {}; B.forEach(b => { BI[b.id] = b; b.lin = b.linien.map(l => l.slice()); b.gen = b.gen.map(l => l.slice());
  b.hof = b.hoefe.map(p => p.slice()); b.df = b.durchfahrten.map(p => p.slice());
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const poly of b.p) for (const ring of poly) for (const [x, y] of ring) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  b.bb = [x0, y0, x1, y1]; b.rand = []; for (const poly of b.p) for (const ring of poly) for (let i = 0; i + 1 < ring.length; i++) b.rand.push([ring[i][0], ring[i][1], ring[i + 1][0], ring[i + 1][1]]);
  b.pfad = pfad(b.p) });
const HG = { strasse: pfad(D.strassenraum), wasser: pfad(D.wasser), bahn: pfad(D.bahn), gruen: pfad(D.gruen) };
function pfad(ps) { const p = new Path2D(); for (const poly of ps) for (const ring of poly) { ring.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath() } return p }
let modus = 'aus', wahl = null /* {b, idx:[…]} */, schwebe = null, blockWahl = null, zug = [] /* gezeichnete Punkte {x,y,art,kante} */, fang = null;
const rueck = [], vor = [];
let maus = { x: 0, y: 0, wx: 0, wy: 0 }, shift = false, alt = false;

// ---------- Geometrie
const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
function nahPunktSeg(px, py, s) { const [ax, ay, bx, by] = s, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return [ax + t * dx, ay + t * dy, t] }
function innen(b, x, y) { let n = 0; for (const poly of b.p) for (const ring of poly) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) n++ } return n % 2 === 1 }
function randAbstand(b, x, y) { let m = 1e9; for (const s of b.rand) { const [qx, qy] = nahPunktSeg(x, y, s); m = Math.min(m, Math.hypot(qx - x, qy - y)) } return m }
function schnitt(a, b) { const [x1, y1, x2, y2] = a, [x3, y3, x4, y4] = b, dn = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); if (Math.abs(dn) < 1e-9) return null;
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / dn, u = ((x1 - x3) * (y1 - y2) - (y1 - y3) * (x1 - x2)) / dn; return [t, u, x1 + t * (x2 - x1), y1 + t * (y2 - y1)] }
const key = (x, y) => Math.round(x * 20) + ',' + Math.round(y * 20);
function blockAn(x, y) { for (const b of B) { if (x < b.bb[0] - 1 || x > b.bb[2] + 1 || y < b.bb[1] - 1 || y > b.bb[3] + 1) continue; if (innen(b, x, y)) return b } return null }
function sichtbar(b) { const m = 30 / V.s; return !(b.bb[2] < V.ox - m || b.bb[0] > V.ox + W / V.s + m || b.bb[3] < V.oy - m || b.bb[1] > V.oy + H / V.s + m) }
function kette(b, i0) {                                    // zusammenhängende Linie bis zur nächsten Abzweigung oder zum Ende
  const grad = {}; b.lin.forEach(s => { for (const k of [key(s[0], s[1]), key(s[2], s[3])]) grad[k] = (grad[k] || 0) + 1 });
  const an = {}; b.lin.forEach((s, i) => { for (const k of [key(s[0], s[1]), key(s[2], s[3])]) (an[k] = an[k] || []).push(i) });
  const drin = new Set([i0]), offen = [i0];
  while (offen.length) { const i = offen.pop(), s = b.lin[i]; for (const k of [key(s[0], s[1]), key(s[2], s[3])]) { if (grad[k] !== 2) continue; for (const j of an[k]) if (!drin.has(j)) { drin.add(j); offen.push(j) } } }
  return [...drin] }
function offeneEnden(b) {                                  // Linienenden, die weder an einer anderen Linie noch am Blockrand liegen
  const grad = {}; b.lin.forEach(s => { for (const k of [key(s[0], s[1]), key(s[2], s[3])]) grad[k] = (grad[k] || 0) + 1 }); const out = [];
  b.lin.forEach(s => { for (const [x, y] of [[s[0], s[1]], [s[2], s[3]]]) { if (grad[key(x, y)] > 1) continue; if (randAbstand(b, x, y) < .1) continue;
    if (b.lin.some(t => t !== s && (() => { const [qx, qy] = nahPunktSeg(x, y, t); return Math.hypot(qx - x, qy - y) < .1 })())) continue; out.push([x, y]) } }); return out }
const gleichP = (a, b) => JSON.stringify(a.map(p => p.map(v => Math.round(v * 10))).sort()) === JSON.stringify(b.map(p => p.map(v => Math.round(v * 10))).sort());
function istHand(b) { return !gleich(b.lin, b.gen) || !gleichP(b.hof, b.hofgen) || b.df.length > 0 }
const gleich = (a, b) => JSON.stringify(a.map(s => s.map(v => Math.round(v * 100))).sort()) === JSON.stringify(b.map(s => s.map(v => Math.round(v * 100))).sort());

// ---------- Grundstücke als Flächen (für Farben und Warnungen; Auftrag 2026-11-17-1633): Blockrand und Linien → ebener Graph → Flächen
function flaechen(b) {
  if (b._f) return b._f;
  const segs = b.rand.concat(b.lin), N = [], TOL = .12;
  const knoten = (x, y) => { for (let i = 0; i < N.length; i++) if (Math.hypot(N[i][0] - x, N[i][1] - y) < TOL) return i; N.push([x, y]); return N.length - 1 };
  const teil = segs.map(() => []);
  const pts = []; for (const s of segs) pts.push([s[0], s[1]], [s[2], s[3]]);
  pts.forEach(p => segs.forEach((s, i) => { const [qx, qy, t] = nahPunktSeg(p[0], p[1], s); if (t > 1e-3 && t < 1 - 1e-3 && Math.hypot(qx - p[0], qy - p[1]) < TOL) teil[i].push([t, qx, qy]) }));
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) { const r = schnitt(segs[i], segs[j]); if (r && r[0] > 1e-3 && r[0] < 1 - 1e-3 && r[1] > 1e-3 && r[1] < 1 - 1e-3) { teil[i].push([r[0], r[2], r[3]]); teil[j].push([r[1], r[2], r[3]]) } }
  const kanten = new Map();
  segs.forEach((s, i) => { const ps = [[0, s[0], s[1]], ...teil[i].sort((a, c) => a[0] - c[0]), [1, s[2], s[3]]].map(p => knoten(p[1], p[2]));
    for (let k = 0; k + 1 < ps.length; k++) { const a = ps[k], c = ps[k + 1]; if (a !== c) kanten.set(Math.min(a, c) + ',' + Math.max(a, c), [a, c]) } });
  const nb = N.map(() => []); for (const [a, c] of kanten.values()) { nb[a].push(c); nb[c].push(a) }
  nb.forEach((l, i) => l.sort((p, q) => Math.atan2(N[p][1] - N[i][1], N[p][0] - N[i][0]) - Math.atan2(N[q][1] - N[i][1], N[q][0] - N[i][0])));
  const besucht = new Set(), F = [];
  for (const [a0, c0] of kanten.values()) for (const [u0, v0] of [[a0, c0], [c0, a0]]) {
    if (besucht.has(u0 + '>' + v0)) continue; const ring = []; let u = u0, v = v0, n = 0;
    while (!besucht.has(u + '>' + v) && n++ < 5000) { besucht.add(u + '>' + v); ring.push(u); const l = nb[v], k = l.indexOf(u); const w = l[(k - 1 + l.length) % l.length]; u = v; v = w }
    let A = 0; for (let k = 0; k < ring.length; k++) { const p = N[ring[k]], q = N[ring[(k + 1) % ring.length]]; A += p[0] * q[1] - q[0] * p[1] } F.push({ ring, A: A / 2 }) }
  // die Außenfläche hat das andere Vorzeichen und den größten Betrag; Flächen mit Vorzeichen der Mehrheit innen behalten
  const aussen = F.reduce((m, f) => Math.abs(f.A) > Math.abs(m.A) ? f : m, F[0] || { A: 0 }), sg = -Math.sign(aussen.A);
  const fl = F.filter(f => Math.sign(f.A) === sg && Math.abs(f.A) >= 1)   /* wie haare_weg: unter 1 m² kein Grundstück (Prüfer 1633, Befund 3) */.map(f => ({ p: f.ring.map(i => N[i]), ring: f.ring, A: Math.abs(f.A) }));
  // Front: Rand der Fläche auf dem Straßenrand des Blocks (b.strasse), Summe ab 2 m; Höfe: Fläche mit einer Hof-Marke
  for (const f of fl) { let front = 0; for (let k = 0; k < f.p.length; k++) { const p = f.p[k], q = f.p[(k + 1) % f.p.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      if (b.strasse.some(s => { const [qx, qy] = nahPunktSeg(mx, my, s); return Math.hypot(qx - mx, qy - my) < .3 })) front += Math.hypot(q[0] - p[0], q[1] - p[1]) } f.front = front;
    f.hof = b.hof.some(([x, y]) => imRing(f.p, x, y)) }
  for (const [x, y] of b.hof) if (!fl.some(f => imRing(f.p, x, y))) { const f = fl.reduce((m, f) => randAbst(f.p, x, y) < randAbst(m.p, x, y) ? f : m, fl[0]); if (f && randAbst(f.p, x, y) < 1) f.hof = true }
  // Marken einordnen: am Hof selbst = Hoftor, im Nachbargrundstück mit ≥ 3 m gemeinsamer Grenze zum Hof = Durchfahrt, sonst ohne Hof
  const gemeinsam = (f, g) => { let L = 0; const ef = new Set(f.ring.map((u, k) => { const v = f.ring[(k + 1) % f.ring.length]; return Math.min(u, v) + ',' + Math.max(u, v) }));
    g.ring.forEach((u, k) => { const v = g.ring[(k + 1) % g.ring.length]; if (ef.has(Math.min(u, v) + ',' + Math.max(u, v))) L += Math.hypot(N[u][0] - N[v][0], N[u][1] - N[v][1]) }); return L };
  const anStr = (x, y) => b.strasse.some(s => { const [qx, qy] = nahPunktSeg(x, y, s); return Math.hypot(qx - x, qy - y) < .6 });   // wie die Prüfung: nur an der Straße (Prüfer 1633, Befund 6)
  const df = b.df.map(([x, y]) => { if (!anStr(x, y)) return 'lose'; const an = fl.filter(f => randAbst(f.p, x, y) < .5);
    if (an.some(f => f.hof)) return 'tor'; if (an.some(f => fl.some(h => h.hof && gemeinsam(f, h) >= 3))) return 'haus'; return 'lose' });
  // Hof ohne Zugang: Front unter 5,5 m (Gang 6 m − 0,5 m wie die Prüfung) und kein Hoftor am Hof, keine Durchfahrt in einem Nachbarhaus
  for (const f of fl) if (f.hof) f.zugang = f.front >= 5.5 || b.df.some(([x, y], i) => df[i] !== 'lose' && (randAbst(f.p, x, y) < .5 || fl.some(g => !g.hof && randAbst(g.p, x, y) < .5 && gemeinsam(g, f) >= 3)));
  return b._f = { fl, df } }
function imRing(p, x, y) { let n = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) n++ } return n % 2 === 1 }
function randAbst(p, x, y) { let m = 1e9; for (let k = 0; k < p.length; k++) { const q = p[(k + 1) % p.length], [qx, qy] = nahPunktSeg(x, y, [p[k][0], p[k][1], q[0], q[1]]); m = Math.min(m, Math.hypot(qx - x, qy - y)) } return m }
function warnungen(b) { if (b.platz || !b.strasse.length) return { ohne: 0, lose: 0, hofz: 0 }; const F = flaechen(b); return { ohne: F.fl.filter(f => !f.hof && f.front < 2).length, lose: F.df.filter(d => d === 'lose').length, hofz: F.fl.filter(f => f.hof && !f.zugang).length } }

// ---------- Bearbeiten (mit Rückgängig)
const schnapp = b => ({ id: b.id, lin: b.lin.map(s => s.slice()), hof: b.hof.map(p => p.slice()), df: b.df.map(p => p.slice()), hand: b.hand });
const zurueck = (b, r) => { b.lin = r.lin; b.hof = r.hof; b.df = r.df; b.hand = r.hand; b._f = null };
function merke(b) { rueck.push(schnapp(b)); vor.length = 0; if (rueck.length > 500) rueck.shift() }
const r1 = v => Math.round(v * 100) / 100;
function teileAn(b, x, y) {                                // Linie, auf deren Mitte (x, y) liegt, dort teilen
  x = r1(x); y = r1(y);
  for (let i = 0; i < b.lin.length; i++) { const s = b.lin[i], [qx, qy, t] = nahPunktSeg(x, y, s); if (Math.hypot(qx - x, qy - y) < .05 && t > .001 && t < .999) { b.lin.splice(i, 1, [s[0], s[1], x, y], [x, y, s[2], s[3]]); return } } }
function loeschen() { if (!wahl) return; const b = wahl.b; merke(b); const weg = new Set(wahl.idx); b.lin = b.lin.filter((_, i) => !weg.has(i)); b.hand = true; wahl = null; nachAenderung(b, 'Linie gelöscht') }
function zeichnenFertig(frei) {
  if (zug.length < 2) { zug = []; return }
  const p0 = zug[0], p1 = zug[1], b = blockAn((p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
  if (!b || b.platz) { melde('Die Linie liegt nicht in einem Block.'); zug = []; return }
  for (let i = 0; i + 1 < zug.length; i++) { const a = zug[i], c = zug[i + 1], n = Math.max(2, Math.ceil(Math.hypot(c.x - a.x, c.y - a.y) / .5));
    for (let k = 1; k < n; k++) { const x = a.x + (c.x - a.x) * k / n, y = a.y + (c.y - a.y) * k / n; if (!innen(b, x, y) && randAbstand(b, x, y) > .15) { melde('Die Linie verlässt den Block – nicht übernommen.'); zug = []; return } } }
  merke(b);
  let neu = []; for (let i = 0; i + 1 < zug.length; i++) neu.push([r1(zug[i].x), r1(zug[i].y), r1(zug[i + 1].x), r1(zug[i + 1].y)]);
  for (const p of [zug[0], zug[zug.length - 1]]) teileAn(b, p.x, p.y);
  // Kreuzungen mit vorhandenen Linien: beide teilen
  for (let guard = 0; guard < 200; guard++) { let hit = null;
    outer: for (let i = 0; i < neu.length; i++) for (let j = 0; j < b.lin.length; j++) { const r = schnitt(neu[i], b.lin[j]); if (r && r[0] > .001 && r[0] < .999 && r[1] > .001 && r[1] < .999) { hit = [i, j, r[2], r[3]]; break outer } }
    if (!hit) break; const [i, j] = hit, x = r1(hit[2]), y = r1(hit[3]), s = neu[i], t = b.lin[j];
    neu.splice(i, 1, [s[0], s[1], x, y], [x, y, s[2], s[3]]); b.lin.splice(j, 1, [t[0], t[1], x, y], [x, y, t[2], t[3]]) }
  b.lin.push(...neu.map(s => s.map(v => Math.round(v * 100) / 100))); b.hand = true; zug = [];
  nachAenderung(b, frei ? 'Linie frei beendet (ein Ende schließt nicht an).' : 'Linie eingezeichnet') }
function nachAenderung(b, txt) { schwebe = null; b._f = null; b.hand = istHand(b); blockWahl = b; sichern(); info(); zeichne(); if (txt) melde(txt) }
function undo() { const r = rueck.pop(); if (!r) return; const b = BI[r.id]; vor.push(schnapp(b)); zurueck(b, r); wahl = null; blockWahl = b; sichern(); info(); zeichne() }
function redo() { const r = vor.pop(); if (!r) return; const b = BI[r.id]; rueck.push(schnapp(b)); zurueck(b, r); wahl = null; blockWahl = b; sichern(); info(); zeichne() }
function zuruecksetzen() { const b = blockWahl; if (!b) { melde('Erst einen Block anklicken.'); return } merke(b); b.lin = b.gen.map(s => s.slice()); b.hof = b.hofgen.map(p => p.slice()); b.df = []; b.hand = false; wahl = null; nachAenderung(b, 'Block ' + b.id + ' wie vom Generator') }
// Höfe (Taste 3) und Durchfahrten (Taste 4), Auftrag 2026-11-17-1539
function hofKlick(wx, wy) { const b = blockAn(wx, wy); if (!b || b.platz) { melde('Hof: in einen Block klicken.'); return }
  merke(b); const tol = Math.min(12 / V.s, 4), i = b.hof.findIndex(p => Math.hypot(p[0] - wx, p[1] - wy) < tol);
  if (i >= 0) { b.hof.splice(i, 1); nachAenderung(b, 'Hof-Marke entfernt') } else { b.hof.push([r1(wx), r1(wy)]); nachAenderung(b, 'Grundstück als Hof markiert (kein Haus). Zugang: Front ab 6 m an der Straße oder eine Durchfahrt (Taste 4).') } }
function randFang(wx, wy) { const tol = 12 / V.s; let best = null;
  for (const b of B) { if (!sichtbar(b) || b.platz) continue; for (const s of b.strasse) { const [qx, qy] = nahPunktSeg(wx, wy, s), dd = Math.hypot(qx - wx, qy - wy); if (dd < tol && (!best || dd < best.dd)) best = { b, x: qx, y: qy, s, dd } } }
  return best }
function dfKlick(wx, wy) { const tol = Math.min(12 / V.s, 4);
  for (const b of B) { const i = b.df.findIndex(p => Math.hypot(p[0] - wx, p[1] - wy) < tol); if (i >= 0) { merke(b); b.df.splice(i, 1); nachAenderung(b, 'Durchfahrt entfernt'); return } }
  const f = randFang(wx, wy); if (!f) { melde('Durchfahrt: auf den Blockrand an einer Straße klicken (nicht an Grün, Wasser oder Nachbarblock).'); return }
  merke(f.b); f.b.df.push([r1(f.x), r1(f.y)]); nachAenderung(f.b, 'Durchfahrt gesetzt (3 m, Erdgeschoss offen) – führt vom Haus an der Straße in den Hof dahinter.') }

// ---------- Speichern, Laden
function stand() { const out = {}; for (const b of B) if (b.hand && istHand(b)) out[b.id] = { flaeche: b.flaeche, mitte: b.mitte, linien: b.lin.map(s => s.map(v => Math.round(v * 100) / 100)), hoefe: b.hof.map(p => p.slice()), durchfahrten: b.df.map(p => p.slice()) };
  return { version: 1, karte: 'karte3', erzeugt: new Date().toISOString(), bloecke: out } }
function sichern() { try { localStorage.setItem('theblock-grundstuecke-hand', JSON.stringify(stand())) } catch (e) { } }
function speichern() { const s = stand(), n = Object.keys(s.bloecke).length; const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 1)], { type: 'application/json' })); a.download = 'grundstuecke-hand.json'; document.body.appendChild(a); a.click(); a.remove();
  melde('Gespeichert: grundstuecke-hand.json mit ' + n + ' Block' + (n === 1 ? '' : 'en') + ' von Hand. Die Datei an Claude schicken.') }
function laden(s, quelle) { let n = 0, falsch = [];
  for (const b of B) { b.lin = b.gen.map(l => l.slice()); b.hof = b.hofgen.map(p => p.slice()); b.df = []; b.hand = false; b._f = null }   // die Datei ist der ganze Stand von Hand (Speichern schreibt alle Blöcke von Hand)
  for (const [id, h] of Object.entries(s.bloecke || {})) { const b = BI[id]; if (!b) { falsch.push(id); continue }
    if (Math.abs(b.flaeche - h.flaeche) > Math.max(1, b.flaeche * .005)) falsch.push(id);
    b.lin = h.linien.map(l => l.slice()); b.hof = (h.hoefe || []).map(p => p.slice()); b.df = (h.durchfahrten || []).map(p => p.slice()); b.hand = true; b._f = null; n++ }
  rueck.length = 0; vor.length = 0; wahl = null; info(); zeichne();
  melde(quelle + ': ' + n + ' Blöcke von Hand geladen (Rückgängig beginnt neu).' + (falsch.length ? ' Achtung, Block hat sich seitdem verändert: ' + falsch.join(', ') : '')) }
document.getElementById('datei').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { laden(JSON.parse(t), f.name); sichern() }) };

// ---------- Fangen
function fangen(wx, wy) {
  const tol = 10 / V.s; let best = null;
  if (alt) return { x: wx, y: wy, art: 'frei' };
  const letzter = zug.length ? zug[zug.length - 1] : null;
  // Shift: rechtwinklig zur Startkante (oder 15°-Schritte); Endpunkt auf dem Strahl, wo er eine Kante oder Linie trifft
  if (shift && letzter) {
    let dx, dy;
    if (zug.length === 1 && letzter.kante) { const [ax, ay, bx, by] = letzter.kante, l = Math.hypot(bx - ax, by - ay); dx = -(by - ay) / l; dy = (bx - ax) / l }
    else { const bl = blockAn(letzter.x, letzter.y) || blockAn(wx, wy); let w0 = 0;            // 15°-Schritte zur nächsten Blockkante (nicht zur Weltachse)
      if (bl) { let m = 1e9; for (const s of bl.rand) { const [qx, qy] = nahPunktSeg(letzter.x, letzter.y, s), dd = Math.hypot(qx - letzter.x, qy - letzter.y); if (dd < m && Math.hypot(s[2] - s[0], s[3] - s[1]) > 2) { m = dd; w0 = Math.atan2(s[3] - s[1], s[2] - s[0]) } } }
      const w = w0 + Math.round((Math.atan2(wy - letzter.y, wx - letzter.x) - w0) / (Math.PI / 12)) * Math.PI / 12; dx = Math.cos(w); dy = Math.sin(w) }
    let t = (wx - letzter.x) * dx + (wy - letzter.y) * dy; if (t < 0) { dx = -dx; dy = -dy; t = -t }   // Prüfer 1505, Befund 3: Strahl zur Maus hin
    const px = letzter.x + dx * t, py = letzter.y + dy * t, ray = [letzter.x, letzter.y, letzter.x + dx * 1e4, letzter.y + dy * 1e4];
    for (const b of B) { if (!sichtbar(b)) continue; for (const [liste, art] of [[b.lin, 'linie'], [b.rand, 'kante']]) for (const s of liste) { const r = schnitt(ray, s); if (!r || r[0] <= 1e-6 || r[1] < -1e-6 || r[1] > 1 + 1e-6) continue;
      const dd = Math.hypot(r[2] - px, r[3] - py); if (dd < tol && Math.hypot(r[2] - letzter.x, r[3] - letzter.y) > .3 && (!best || dd < best.dd)) best = { x: r[2], y: r[3], art, kante: s, dd } } }
    return best || { x: px, y: py, art: 'frei' } }
  for (const b of B) { if (!sichtbar(b)) continue;            // Ecken: Linienenden und Blockecken
    for (const s of b.lin.concat(b.rand)) for (const [x, y] of [[s[0], s[1]], [s[2], s[3]]]) { const dd = Math.hypot(x - wx, y - wy); if (dd < tol && (!best || dd < best.dd)) best = { x, y, art: 'ecke', dd } } }
  if (best) return best;
  for (const b of B) { if (!sichtbar(b)) continue;
    for (const [liste, art] of [[b.lin, 'linie'], [b.rand, 'kante']]) for (const s of liste) { const [qx, qy] = nahPunktSeg(wx, wy, s), dd = Math.hypot(qx - wx, qy - wy); if (dd < tol && (!best || dd < best.dd - 1e-9 || (art === 'linie' && best.art === 'kante' && dd < best.dd + .2 / V.s))) best = { x: qx, y: qy, art, kante: s, dd } } }
  return best || { x: wx, y: wy, art: 'frei' } }
function linieUnter(wx, wy) { const tol = 6 / V.s; let best = null;
  for (const b of B) { if (!sichtbar(b)) continue; b.lin.forEach((s, i) => { const [qx, qy] = nahPunktSeg(wx, wy, s), dd = Math.hypot(qx - wx, qy - wy); if (dd < tol && (!best || dd < best.dd)) best = { b, i, dd } }) }
  return best ? { b: best.b, idx: kette(best.b, best.i) } : null }

// ---------- Zeichnen
function groesse() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; zeichne() }
function zeichne() {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#9b9b96'; cx.fillRect(0, 0, W, H);
  cx.setTransform(dpr * V.s, 0, 0, dpr * V.s, -V.ox * V.s * dpr, -V.oy * V.s * dpr); const px = 1 / V.s;
  cx.fillStyle = '#8c8c8c'; cx.fill(HG.strasse, 'evenodd'); cx.fillStyle = '#a8b78f'; cx.fill(HG.gruen, 'evenodd'); cx.fillStyle = '#7f98ad'; cx.fill(HG.wasser, 'evenodd'); cx.fillStyle = '#9d8f7f'; cx.fill(HG.bahn, 'evenodd');
  for (const b of B) { if (!sichtbar(b)) continue; cx.fillStyle = b.platz ? '#cfc8b8' : b.hand ? '#cfe0ef' : '#e8d6b3'; cx.fill(b.pfad, 'evenodd');
    cx.lineWidth = (b === blockWahl ? 3 : 1.6) * px; cx.strokeStyle = b === blockWahl ? '#1b4f8a' : '#333'; cx.stroke(b.pfad);
    if (V.s > .5 && !b.platz && b.strasse.length) { const F = flaechen(b); for (const f of F.fl) { if (!f.hof && f.front >= 2) continue; cx.fillStyle = f.hof ? 'rgba(110,170,90,.75)' : 'rgba(220,60,60,.6)'; cx.beginPath(); f.p.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.closePath(); cx.fill();
      if (f.hof && !f.zugang) { cx.lineWidth = 3 * px; cx.strokeStyle = '#f2c200'; cx.stroke() } } }
    cx.lineWidth = 1.1 * px; cx.strokeStyle = '#222'; cx.beginPath(); for (const s of b.lin) { cx.moveTo(s[0], s[1]); cx.lineTo(s[2], s[3]) } cx.stroke();
    if (V.s > .8) { cx.fillStyle = '#c00'; for (const [x, y] of offeneEnden(b)) { cx.beginPath(); cx.arc(x, y, 4 * px, 0, 7); cx.fill() } }
    for (const [x, y] of b.df) { let s0 = null, m = 1e9; for (const s of b.rand) { const [qx, qy] = nahPunktSeg(x, y, s), dd = Math.hypot(qx - x, qy - y); if (dd < m) { m = dd; s0 = s } }
      const l = Math.hypot(s0[2] - s0[0], s0[3] - s0[1]) || 1, ux = (s0[2] - s0[0]) / l, uy = (s0[3] - s0[1]) / l; let nx = -uy, ny = ux; if (!innen(b, x + nx * .5, y + ny * .5)) { nx = -nx; ny = -ny }
      const art_ = (b.platz || !b.strasse.length) ? 'lose' : flaechen(b).df[b.df.findIndex(p => p[0] === x && p[1] === y)];
      cx.fillStyle = art_ === 'tor' ? '#1a5fd0' : art_ === 'haus' ? '#6b3b12' : '#ff1a1a'; cx.beginPath(); cx.moveTo(x - ux * 1.5, y - uy * 1.5); cx.lineTo(x + ux * 1.5, y + uy * 1.5); cx.lineTo(x + ux * 1.5 + nx * 4, y + uy * 1.5 + ny * 4); cx.lineTo(x - ux * 1.5 + nx * 4, y - uy * 1.5 + ny * 4); cx.closePath(); cx.fill() } }
  for (const b of B) { if (!sichtbar(b)) continue; for (const [x, y] of b.hof) { cx.fillStyle = 'rgba(70,140,60,.9)'; cx.beginPath(); cx.arc(x, y, 9 * px, 0, 7); cx.fill(); cx.lineWidth = 2 * px; cx.strokeStyle = '#fff'; cx.stroke() } }
  for (const [w, farbe, dick] of [[schwebe, '#e07b00', 3], [wahl, '#d00', 4]]) { if (!w) continue; cx.lineWidth = dick * px; cx.strokeStyle = farbe; cx.beginPath(); for (const i of w.idx) { const s = w.b.lin[i]; cx.moveTo(s[0], s[1]); cx.lineTo(s[2], s[3]) } cx.stroke() }
  if (zug.length) { const pts = zug.concat(fang ? [fang] : []); cx.lineWidth = 2 * px; cx.strokeStyle = '#0a5ad0'; cx.setLineDash([6 * px, 4 * px]); cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y)); cx.stroke(); cx.setLineDash([]) }
  if (modus === 'zei' && fang && fang.art !== 'frei') { cx.fillStyle = '#e07b00'; cx.beginPath(); cx.arc(fang.x, fang.y, 5 * px, 0, 7); cx.fill() }
  if (modus === 'df' && fang) { cx.fillStyle = '#e07b00'; cx.beginPath(); cx.arc(fang.x, fang.y, 5 * px, 0, 7); cx.fill() }
  // Straßennamen und Maße in Bildpunkten
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (V.s > .6) { cx.font = 'bold 11px Georgia'; cx.fillStyle = '#fff'; for (const b of B) { if (!sichtbar(b)) continue; for (const [x, y] of b.hof) cx.fillText('Hof', (x - V.ox) * V.s - 9, (y - V.oy) * V.s + 4) } }
  if (V.s > 1.2) { cx.font = '12px Georgia'; cx.fillStyle = '#fff'; cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.lineWidth = 3; const schon = new Set();
    for (const s of D.strassen) { if (schon.has(s.n)) continue; const k = Math.floor(s.p.length / 2) - 1 < 0 ? 0 : Math.floor(s.p.length / 2) - 1, a = s.p[k], c = s.p[k + 1] || a, x = ((a[0] + c[0]) / 2 - V.ox) * V.s, y = ((a[1] + c[1]) / 2 - V.oy) * V.s;
      if (x < 0 || y < 0 || x > W || y > H) continue; schon.add(s.n); cx.strokeText(s.n, x + 4, y - 4); cx.fillText(s.n, x + 4, y - 4) } }
  if (zug.length && fang) { const l = zug[zug.length - 1], m = Math.hypot(fang.x - l.x, fang.y - l.y), x = (fang.x - V.ox) * V.s, y = (fang.y - V.oy) * V.s;
    cx.font = 'bold 13px Georgia'; cx.fillStyle = '#0a3d8f'; cx.fillText(m.toFixed(1).replace('.', ',') + ' m', x + 10, y + 18) }
  // Maßstab
  const m = [1, 2, 5, 10, 20, 50, 100, 200, 500].find(v => v * V.s > 80) || 500; cx.fillStyle = '#222'; cx.fillRect(W - 30 - m * V.s, H - 24, m * V.s, 4); cx.font = '12px Georgia'; cx.fillText(m + ' m', W - 30 - m * V.s, H - 30) }

function info() { const el = document.getElementById('info'), n = B.filter(b => b.hand && istHand(b)).length;
  let t = '<b>Feld ' + Math.floor(maus.wx / 3) + ', ' + Math.floor(maus.wy / 3) + '</b> · ' + maus.wx.toFixed(1).replace('.', ',') + ' / ' + maus.wy.toFixed(1).replace('.', ',') + ' m<br>';
  const wb = B.filter(b => b.hand && (warnungen(b).ohne || warnungen(b).lose || warnungen(b).hofz)).map(b => b.id);
  if (wb.length) t += '<span class="warn"><b>Warnungen in Block ' + wb.join(', ') + '</b> (Block-Nr. oben eingeben)</span><br>';
  t += 'Modus: <b>' + ({ aus: 'Auswählen / Löschen', zei: 'Zeichnen', hof: 'Hof markieren', df: 'Durchfahrt setzen' })[modus] + '</b><br>Blöcke von Hand: <b>' + n + '</b><hr>';
  const b = blockWahl; if (b) { const oe = offeneEnden(b).length; t += '<b>Block ' + b.id + '</b> · ' + b.viertel + '<br>' + b.nn + '<br>' + Math.round(b.flaeche).toLocaleString('de') + ' m² · ' + b.lin.length + ' Linienstücke · ' + b.hof.length + ' Hof · ' + b.df.length + ' Durchfahrt<br>' + (b.platz ? '<span class="warn">Platz – kein Bauland</span>' : b.hand ? '<b>von Hand</b>' : 'vom Generator') + (oe ? '<br><span class="warn">' + oe + ' Linienende(n) schließen nicht an</span>' : '');
    const w = warnungen(b), F = flaechen(b); t += '<br>' + F.fl.length + ' Grundstücke · Punkte: ' + F.df.filter(d => d === 'tor').length + ' Hoftor, ' + F.df.filter(d => d === 'haus').length + ' Durchfahrt';
    if (w.ohne) t += '<br><span class="warn">' + w.ohne + ' Grundstück(e) ohne Straße (rot) – als Hof markieren oder Linie löschen</span>';
    if (w.lose) t += '<br><span class="warn">' + w.lose + ' Punkt(e) ohne Hof (rot) – Hof markieren oder Punkt entfernen</span>';
    if (w.hofz) t += '<br><span class="warn">' + w.hofz + ' Hof ohne Zugang (gelb umrandet) – Hoftor oder Durchfahrt setzen</span>' }
  else t += 'Block anklicken für Angaben.';
  el.innerHTML = t }
let meldT = 0; function melde(t) { const el = document.getElementById('meldung'); el.textContent = t; el.style.display = 'block'; clearTimeout(meldT); meldT = setTimeout(() => el.style.display = 'none', 4000) }
function setzeModus(m) { modus = m; zug = []; fang = null; wahl = null; schwebe = null; for (const [id, k] of [['mAus', 'aus'], ['mZei', 'zei'], ['mHof', 'hof'], ['mDf', 'df']]) document.getElementById(id).classList.toggle('an', m === k); info(); zeichne() }
function zuBlock(b) { const [x0, y0, x1, y1] = b.bb; V.s = Math.min(W / (x1 - x0 + 60), H / (y1 - y0 + 60)); V.ox = (x0 + x1) / 2 - W / 2 / V.s; V.oy = (y0 + y1) / 2 - H / 2 / V.s; blockWahl = b; info(); zeichne() }

// ---------- Bedienung
let drag = null;
cv.addEventListener('mousedown', e => { drag = { x: e.clientX, y: e.clientY, ox: V.ox, oy: V.oy, bewegt: false, knopf: e.button } });
addEventListener('mousemove', e => { shift = e.shiftKey; alt = e.altKey; maus.x = e.clientX; maus.y = e.clientY; maus.wx = V.ox + e.clientX / V.s; maus.wy = V.oy + e.clientY / V.s;
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) drag.bewegt = true; if (drag.bewegt) { V.ox = drag.ox - dx / V.s; V.oy = drag.oy - dy / V.s } }
  if (modus === 'aus') schwebe = drag && drag.bewegt ? null : linieUnter(maus.wx, maus.wy); else if (modus === 'zei') fang = fangen(maus.wx, maus.wy); else if (modus === 'df') fang = randFang(maus.wx, maus.wy); else fang = null;
  info(); zeichne() });
addEventListener('mouseup', e => { const d = drag; drag = null; if (!d || d.bewegt || d.knopf !== 0 || e.target !== cv) return;
  const wx = V.ox + e.clientX / V.s, wy = V.oy + e.clientY / V.s;
  if (modus === 'aus') { wahl = linieUnter(wx, wy); const b = wahl ? wahl.b : blockAn(wx, wy); if (b) blockWahl = b; info(); zeichne(); return }
  if ((modus === 'hof' || modus === 'df') && e.detail > 1) return;     // Doppelklick setzt nicht doppelt (Prüfer 1539, Befund 6)
  if (modus === 'hof') { hofKlick(wx, wy); return }
  if (modus === 'df') { dfKlick(wx, wy); return }
  if (e.detail > 1 && !zug.length) return;                  // zweiter Klick eines Doppelklicks beginnt keine neue Linie (Prüfer 1505, Befund 6)
  const p = fangen(wx, wy); if (zug.length && Math.hypot(p.x - zug[zug.length - 1].x, p.y - zug[zug.length - 1].y) < .2) return;
  zug.push(p); if (zug.length >= 2 && p.art !== 'frei') zeichnenFertig(false); zeichne() });
cv.addEventListener('dblclick', e => { if (modus === 'zei' && zug.length >= 2) zeichnenFertig(true) });
cv.addEventListener('wheel', e => { e.preventDefault(); const f = Math.exp(-e.deltaY * .0015), wx = V.ox + e.clientX / V.s, wy = V.oy + e.clientY / V.s; V.s = Math.max(.15, Math.min(40, V.s * f)); V.ox = wx - e.clientX / V.s; V.oy = wy - e.clientY / V.s; zeichne() }, { passive: false });
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { shift = e.shiftKey; alt = e.altKey; if (e.target.tagName === 'INPUT') return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); speichern(); return }
  if (e.key === 'h' || e.key === 'H') { const el = document.getElementById('hilfe'); el.style.display = el.style.display === 'none' ? '' : 'none'; return }
  if (e.key === '1') setzeModus('aus'); else if (e.key === '2') setzeModus('zei'); else if (e.key === '3') setzeModus('hof'); else if (e.key === '4') setzeModus('df');
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); loeschen() }
  else if (e.key === 'Escape') { zug = []; wahl = null; zeichne() }
  else if (e.key === 'Enter' && modus === 'zei') zeichnenFertig(true);
  if (modus === 'zei') { fang = fangen(maus.wx, maus.wy); zeichne() } });
addEventListener('keyup', e => { shift = e.shiftKey; alt = e.altKey; if (modus === 'zei') { fang = fangen(maus.wx, maus.wy); zeichne() } });
document.getElementById('mHof').onclick = () => setzeModus('hof'); document.getElementById('mDf').onclick = () => setzeModus('df');
document.getElementById('mAus').onclick = () => setzeModus('aus'); document.getElementById('mZei').onclick = () => setzeModus('zei');
document.getElementById('bLoe').onclick = loeschen; document.getElementById('bUnd').onclick = undo; document.getElementById('bWie').onclick = redo;
document.getElementById('bRes').onclick = zuruecksetzen; document.getElementById('bSpe').onclick = speichern; document.getElementById('bLad').onclick = () => document.getElementById('datei').click();
document.getElementById('suche').addEventListener('keydown', e => { if (e.key !== 'Enter') return; const v = e.target.value.trim(), m = v.match(/^(\d+)\s*[,; ]\s*(\d+)$/);
  if (m) { const x = +m[1] * 3 + 1.5, y = +m[2] * 3 + 1.5; V.s = 3; V.ox = x - W / 2 / V.s; V.oy = y - H / 2 / V.s; blockWahl = blockAn(x, y); info(); zeichne(); return }
  const b = BI[+v]; if (b) zuBlock(b); else melde('Block ' + v + ' gibt es nicht.') });
addEventListener('resize', groesse);
groesse(); V.s = Math.min(W, H) / D.groesse; V.ox = -(W / V.s - D.groesse) / 2; V.oy = -(H / V.s - D.groesse) / 2; info(); zeichne();
try { const alt_ = localStorage.getItem('theblock-grundstuecke-hand'); if (alt_) { const s = JSON.parse(alt_), jetzt = stand(), n = Object.keys(s.bloecke || {}).length;
  const fp = st => JSON.stringify(Object.keys(st.bloecke || {}).sort().map(k => [k, st.bloecke[k].linien.map(l => l.join()).sort(), (st.bloecke[k].hoefe || []).map(p => p.join()).sort(), (st.bloecke[k].durchfahrten || []).map(p => p.join()).sort()]));
  const gleichStand = fp(s) === fp(jetzt);
  if (n && !gleichStand) { const z = new Date(s.erzeugt || 0).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
    if (confirm('Im Browser liegt Arbeit, die nicht in dieser Datei steckt (' + n + ' Blöcke von Hand, ' + z + '). Laden?')) laden(s, 'Browser');
    else localStorage.setItem('theblock-grundstuecke-hand-alt', alt_) } } } catch (e) { }
window.__ed = { B, BI, V, laden, stand, setzeModus, zuBlock, linieUnter, fangen, offeneEnden, blockAn, flaechen, warnungen }; window.__fertig = true;
</script></body></html>'''

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]
    aus = a[a.index('--aus') + 1] if '--aus' in a else 'dist/grundstuecke-editor.html'
    hand = a[a.index('--hand') + 1] if '--hand' in a else 'art/karte3/geo/hand.json'
    stand = a[a.index('--stand') + 1] if '--stand' in a else 'art/karte3/geo/stand-l2.json'
    Dt = daten(stand=stand, hand=hand)
    open(aus, 'w').write(SEITE.replace('__DATEN__', json.dumps(Dt, separators=(',', ':'), ensure_ascii=False)))
    print(json.dumps(dict(aus=aus, mb=round(os.path.getsize(aus) / 1e6, 2), bloecke=len(Dt['bloecke']), linien=sum(len(b['linien']) for b in Dt['bloecke']),
                          von_hand=sum(b['hand'] for b in Dt['bloecke']))))
