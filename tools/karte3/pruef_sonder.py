# Vorbild: SB17 (Vorschlag, Auftrag 2026-11-18-1705) – Prüfung der Sonderbauten (Lieferung C, bauzettel-sonderbauten-k3.md), vor dem Bau geschrieben.
# Fassung 2 (Auftrag 2026-11-18-1741, vor Runde 3 geschrieben): Kesselhaus nach den Fotos und den Antworten des Projektinhabers 17:41.
"""Prüft die Sonderbauten in einer Häuser-Datei (Körper mit teil = 'sonderbau', Feld 'sonder' = Name; Grundstück in H['sonder_gelaende'][Name]).

Aufruf: python3 tools/karte3/pruef_sonder.py <haeuser.json> [--stand art/karte3/geo/stand-l2.json] [--gegenprobe]
  S1  Gelände: das Grundstück liegt im Werk (Gebiet aus lage.json bis an die Straßen, ohne Straßenraum) und ist halb so groß (45–55 %; Festlegung 13.11.,
      bestätigt 17:41 „2. Ja“); der Rest des Werks bleibt Park (kein Körper); jeder Körper steht nur auf dem Grundstück, nicht im Straßenraum, Wasser, Bahn, Grundstücken.
  S2  Tor und Mauer: Mauer 3,5 m ± 0,2 hoch („1. Ja“: Mauer 3,5 m direkt an der Gehwegkante) und geschlossen bis auf genau ein Tor 12 m ± 1 („großes Tor in der Mitte“),
      Torpfeiler an beiden Seiten; das Tor in der Mitte der Front an der Feldstraße (Mitte ± 10 % der Frontlänge), ≤ 1,5 m vom Straßenraum;
      die Front des Grundstücks liegt an der Gehwegkante (≥ 95 % der Werkfront an der Feldstraße ≤ 0,3 m vom Grundstücksrand);
      Eingang an der Wand eines Anbaus oder des Hauptbaus; die gerade Linie vom Tor zur Tür kreuzt keinen Körper.
  S3  Form nach den Fotos (art/stil/orte/kesselhaus-*; Antworten 17:41): Halle mit Satteldach, Giebel zum Tor; Traufe 13 m ± 1,5, First 17,5 m ± 1 („3. Ja, wie auf dem Foto“),
      Neigung 30° ± 5, Breite 14,5 m ± 20 % (vom Foto gemessen); Gebäude länglich (Länge : Breite ≥ 1,3, Länge längs der Achse Tor–Halle);
      vor dem Giebel der Anbau (zwischen Halle und Tor); vom Tor aus gesehen grauer Rundturm (Beton) links in der vorderen Hälfte, Backstein-Schornstein rechts in der Ecke zwischen Flügel und Kopfbau (≤ 0,5 m zu beiden; Festlegung 13.11., 1:24);
      Schornstein 25 m ± 20 %, rund (≥ 12 Ecken), direkt am Gebäude (≤ 0,3 m); hinten ein flach gedeckter Kopfbau mit Spruchband, mindestens so hoch wie die Traufe;
      dazu laut Festlegungen (11.–13.11.) Flügel, Außentreppe, gelber Nebenbau, Werkstatt und Mauerreste.
  S4  Garten: mindestens 90 % des Grundstücks frei (geschichte.md: „schöner, alter, geräumiger Garten“; 90 % eigene Wahl).
  S5  (eigene Werkzeuge) Sturzkarte 0 und Ladetest – laufen über tools/pruef_sturz.py und test/karte3-lade.cjs.
Links und rechts wie im Motor (welt_motor.html): Blick b → vorn (sin b, −cos b), rechts (cos b, sin b); also rechts = (−vorn_y, vorn_x).
--gegenprobe: sechs verdorbene Fassungen (auf die Straße geschoben, Tor zugemauert, Mauer 2,5 m, Turm und Schornstein vertauscht, First 14 m, Garten zugebaut) – jede muss ihre Prüfung verletzen.
"""
import json, sys, math, copy
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely.ops import linemerge
import shapely

WERK = {'Kesselhaus': ((400, 1145, 760, 1370), (540, 1250))}       # lage.json, Gebiet „Werk“; Gelände = Rechteck ohne Straßenraum (0,1 m), Teil mit dem Punkt
SOLL = dict(anteil=(.45, .55), mauer=(3.3, 3.7), tor=(11.0, 13.0), traufe=(11.5, 14.5), first=(16.5, 18.5), neigung=(25, 35), breite=(14.5 * .8, 14.5 * 1.2),
            laengs=1.3, schornstein=(20.0, 30.0))
TEILE = ('fluegel', 'treppe', 'nebenbau', 'werkstatt', 'mauerrest')
BAU = ('haupt', 'anbau', 'fluegel', 'kopfbau')


def mp(p): return shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))


def werk_gelaende(SR, name):
    (x0, y0, x1, y1), pt = WERK[name]; A = box(x0, y0, x1, y1).difference(SR.buffer(.1))
    return next(g for g in getattr(A, 'geoms', [A]) if g.contains(Point(pt)))


def front_feld(ring, SR):
    """Teil des Rands an der Feldstraße: längster zusammenhängender Lauf ≤ 0,3 m vom Straßenraum mit Mitte östlich von x 650."""
    C = list(ring.coords); seg = [LineString([a, b]) for a, b in zip(C, C[1:]) if math.dist(a, b) > 1e-6 and SR.distance(LineString([a, b])) <= .3 and (a[0] + b[0]) / 2 > 650]
    if not seg: return None
    m = linemerge(shapely.union_all(seg)); L = list(getattr(m, 'geoms', [m]))
    return max(L, key=lambda g: g.length)


def pruefe(H, D):
    K = H['koerper']; SR = mp(D['strassenraum']); WA = mp(D['wasser']); BA = mp(D['bahn']); GR = shapely.union_all([mp(g['p']) for g in D['grundstuecke']])
    sonder = {}
    for k in K:
        if k.get('teil') == 'sonderbau': sonder.setdefault(k['sonder'], []).append(k)
    f = {}; z = []
    def bef(p, t): f.setdefault(p, []).append(t)
    for name in WERK:
        kk = sonder.get(name, []); werk = werk_gelaende(SR, name)
        if not kk:
            for p in ('S1', 'S2', 'S3', 'S4'): bef(p, name + ' fehlt')
            continue
        gp = (H.get('sonder_gelaende') or {}).get(name)
        if not gp:
            bef('S1', name + ': Grundstück (sonder_gelaende) fehlt'); gel = werk
        else:
            gel = shapely.make_valid(Polygon(gp)); ant = gel.area / werk.area
            if gel.difference(werk.buffer(.05)).area > .5: bef('S1', '%s: Grundstück %.0f m² außerhalb des Werks' % (name, gel.difference(werk).area))
            if not SOLL['anteil'][0] <= ant <= SOLL['anteil'][1]: bef('S1', '%s: Grundstück %.0f %% des Werks (Soll halb so groß, 45–55 %%)' % (name, ant * 100))
            z.append('%s: Grundstück %.0f m² = %.0f %% des Werks (%.0f m²), Rest Park' % (name, gel.area, ant * 100, werk.area))
            park = werk.difference(gel.buffer(.05)); im_park = [k for k in K if park.intersection(Polygon(k['p'])).area > .5]
            if im_park: bef('S1', '%s: %d Körper im Park (Rest des Werks)' % (name, len(im_park)))
        geb = gel.buffer(.05)
        for k in kk:
            P = shapely.make_valid(Polygon(k['p']))
            for nm, F in (('Straßenraum', SR), ('Wasser', WA), ('Bahn', BA), ('Grundstück', GR)):
                a = P.intersection(F).area
                if a > .05: bef('S1', '%s (%s): %.1f m² auf %s' % (name, k['rolle'], a, nm))
            if P.difference(geb).area > .05: bef('S1', '%s (%s): %.1f m² außerhalb des Grundstücks' % (name, k['rolle'], P.difference(geb).area))
        R = lambda r: [k for k in kk if k['rolle'] == r]
        haupt, mauer, schorn, turm, kopf, anbau = R('haupt'), R('mauer'), R('schornstein'), R('turm'), R('kopfbau'), R('anbau')
        # S2: Mauer
        for k in mauer:
            h = k['oben'] - k['unten']
            if not SOLL['mauer'][0] <= h <= SOLL['mauer'][1]: bef('S2', '%s: Mauer %.1f m hoch (Soll 3,5 m)' % (name, h)); break
        ring = gel.exterior; M = shapely.union_all([Polygon(k['p']) for k in mauer]) if mauer else Polygon()
        rest = ring.difference(M.buffer(.05)); luecken = [g for g in getattr(rest, 'geoms', [rest]) if g.length > .2]
        tor = None
        if len(luecken) != 1 or not SOLL['tor'][0] <= luecken[0].length <= SOLL['tor'][1]:
            bef('S2', '%s: Mauer mit %d Lücken (%s m), Soll genau ein Tor 12 m' % (name, len(luecken), ', '.join('%.1f' % g.length for g in luecken)))
        else:
            tor = luecken[0].interpolate(.5, normalized=True); d = SR.distance(tor)
            if d > 1.5: bef('S2', '%s: Tor %.1f m vom Straßenraum' % (name, d))
            fr = front_feld(ring, SR)
            if fr is None: bef('S2', '%s: keine Front an der Feldstraße' % name)
            else:
                t = fr.project(tor) / fr.length
                if abs(t - .5) > .1: bef('S2', '%s: Tor bei %.0f %% der Front (Soll Mitte ± 10 %%)' % (name, t * 100))
                z.append('%s: Tor %.1f m breit bei %.0f %% der Front (%.0f m) an der Feldstraße' % (name, luecken[0].length, t * 100, fr.length))
            enden = [Point(luecken[0].coords[0]), Point(luecken[0].coords[-1])]
            pf = [Polygon(k['p']) for k in R('torpfeiler')]
            if not all(any(p.distance(e) <= 1.5 and q['oben'] - q['unten'] >= 4 for p, q in zip(pf, R('torpfeiler'))) for e in enden): bef('S2', '%s: Torpfeiler fehlen' % name)
        wf = front_feld(werk.exterior, SR)
        if wf is not None:
            nah = wf.intersection(ring.buffer(.3)).length / wf.length
            if nah < .95: bef('S2', '%s: nur %.0f %% der Werkfront an der Feldstraße am Grundstück (Mauer nicht an der Gehwegkante)' % (name, nah * 100))
            else: z.append('%s: Mauer an der Gehwegkante auf %.0f %% der Werkfront' % (name, nah * 100))
        tueren = [k for k in kk if k['rolle'] in ('haupt', 'anbau') and k.get('tuer')]
        if not tueren or any(Polygon(k['p']).exterior.distance(Point(k['tuer'])) > .5 for k in tueren): bef('S2', '%s: keine Tür an der Wand' % name)
        elif tor is not None:
            for k in tueren:
                weg = LineString([(tor.x, tor.y), tuple(k['tuer'])]); andere = [Polygon(q['p']) for q in K if q is not k and not q.get('schwebend') and q.get('rolle') != 'boden']   # Pflaster ist begehbar
                if any(weg.crosses(o) or weg.within(o) for o in andere if o.distance(weg) < 1): bef('S2', '%s: Weg vom Tor zur Tür kreuzt einen Körper' % name)
        # S3: Form
        if len(haupt) != 1 or not haupt[0].get('f') or len(haupt[0]['p']) != 4: bef('S3', '%s: Halle mit Satteldach (ein Körper, 4 Ecken) fehlt' % name); continue
        h = haupt[0]; P = Polygon(h['p']); c = P.centroid; E = [math.dist(h['p'][i], h['p'][(i + 1) % 4]) for i in range(4)]
        fr_ = h['fr']; fl = math.hypot(*fr_); fr_ = (fr_[0] / fl, fr_[1] / fl)
        par = [abs(((h['p'][(i + 1) % 4][0] - h['p'][i][0]) * fr_[0] + (h['p'][(i + 1) % 4][1] - h['p'][i][1]) * fr_[1]) / E[i]) for i in range(4)]
        i0 = 0 if par[0] >= par[1] else 1; tiefe = (E[(i0 + 1) % 4] + E[(i0 + 3) % 4]) / 2
        traufe = h['oben'] - h['unten']; first = traufe + min(7, tiefe / 2 * math.tan(math.radians(h['fn'])))   # wie welt_motor.html (Satteldach)
        for nm, ist, (lo, hi), e in (('Traufe', traufe, SOLL['traufe'], 'm'), ('First', first, SOLL['first'], 'm'), ('Neigung', h['fn'], SOLL['neigung'], '°'), ('Breite der Halle', tiefe, SOLL['breite'], 'm')):
            if not lo <= ist <= hi: bef('S3', '%s: %s %.1f %s (Soll %.1f–%.1f)' % (name, nm, ist, e, lo, hi))
        z.append('%s: Halle %.1f m breit, Traufe %.1f m, First %.1f m, Neigung %.0f°' % (name, tiefe, traufe, first, h['fn']))
        if tor is None: bef('S3', '%s: Seiten nicht messbar (kein Tor)' % name); continue
        vx, vy = c.x - tor.x, c.y - tor.y; vl = math.hypot(vx, vy); vx, vy = vx / vl, vy / vl            # vorn = Blick vom Tor auf die Halle
        rx, ry = -vy, vx                                                                                  # rechts (Motor)
        if abs(fr_[0] * vx + fr_[1] * vy) < .9: bef('S3', '%s: First nicht auf das Tor gerichtet (Giebel nicht vorn)' % name)
        lage = lambda q: (Polygon(q['p']).centroid.x - c.x, Polygon(q['p']).centroid.y - c.y)
        an = lambda q, r: lage(q)[0] * r[0] + lage(q)[1] * r[1]
        if not any(an(a_, (vx, vy)) < -tiefe / 2 for a_ in anbau): bef('S3', '%s: kein Anbau vor dem Giebel' % name)
        for nm, kk_, sg, art in (('Rundturm (links)', turm, -1, 'beton'), ('Schornstein (rechts)', schorn, 1, 'backstein')):
            fuss = min(kk_, key=lambda q: q['unten']) if kk_ else None
            if not fuss or len(fuss['p']) < 12 or fuss.get('art') != art: bef('S3', '%s: %s fehlt oder nicht rund' % (name, nm)); continue
            if sg * an(fuss, (rx, ry)) < 3: bef('S3', '%s: %s auf der falschen Seite (%.1f m)' % (name, nm, an(fuss, (rx, ry))))
            if art == 'beton' and an(fuss, (vx, vy)) > 0: bef('S3', '%s: %s nicht in der vorderen Hälfte' % (name, nm))
            if art == 'backstein':                                                                     # Festlegung 13.11., 1:24: Schornstein in der Ecke (zweiter Prüfer Runde 3, Befund 7)
                fl, kb = shapely.union_all([Polygon(q['p']) for q in R('fluegel')]), shapely.union_all([Polygon(q['p']) for q in kopf])
                if fl.is_empty or kb.is_empty or Polygon(fuss['p']).distance(fl) > .5 or Polygon(fuss['p']).distance(kb) > .5: bef('S3', '%s: Schornstein nicht in der Ecke zwischen Flügel und Kopfbau' % name)
        if schorn:
            hs = max(k['oben'] for k in schorn) - min(k['unten'] for k in schorn); fuss = min(schorn, key=lambda q: q['unten'])
            if not SOLL['schornstein'][0] <= hs <= SOLL['schornstein'][1]: bef('S3', '%s: Schornstein %.1f m (Soll 25 m)' % (name, hs))
            bau = shapely.unary_union([Polygon(q['p']) for q in kk if q['rolle'] in BAU])
            if Polygon(fuss['p']).distance(bau) > .3: bef('S3', '%s: Schornstein nicht am Gebäude' % name)
            z.append('%s: Schornstein %.1f m, %.1f m rechts; Turm %s' % (name, hs, an(fuss, (rx, ry)), '%.1f m links' % -an(min(turm, key=lambda q: q['unten']), (rx, ry)) if turm else 'fehlt'))
        if not any(not q.get('f') and q.get('spruchband') and an(q, (vx, vy)) > tiefe / 2 and q['oben'] - q['unten'] >= traufe for q in kopf):
            bef('S3', '%s: hinten kein flacher Kopfbau mit Spruchband (≥ Traufe)' % name)
        bau = [q for q in kk if q['rolle'] in BAU]; pr = [(Polygon(q['p']).exterior.coords) for q in bau]
        sl = [x * vx + y * vy for cs in pr for x, y in cs]; sq = [x * rx + y * ry for cs in pr for x, y in cs]
        lae, bre = max(sl) - min(sl), max(sq) - min(sq)
        if lae < SOLL['laengs'] * bre: bef('S3', '%s: nicht länglich (%.0f × %.0f m)' % (name, lae, bre))
        z.append('%s: Gebäude %.0f m lang, %.0f m breit' % (name, lae, bre))
        fehlt = [t for t in TEILE if not R(t)]
        if fehlt: bef('S3', '%s: es fehlen %s' % (name, ', '.join(fehlt)))
        # S4: Garten
        belegt = shapely.union_all([Polygon(k['p']) for k in K if Polygon(k['p']).intersects(gel) and k.get('rolle') not in ('mauer', 'mauerrest')]).intersection(gel).area
        frei = 1 - belegt / gel.area; z.append('%s: Garten %.1f %% frei (Soll ≥ 90)' % (name, frei * 100))
        if frei < .9: bef('S4', '%s: nur %.1f %% frei' % (name, frei * 100))
    return f, z


if __name__ == '__main__':
    a = sys.argv[1:]; st = a[a.index('--stand') + 1] if '--stand' in a else 'art/karte3/geo/stand-l2.json'
    H = json.load(open(a[0])); D = json.load(open(st))
    if '--gegenprobe' in a:
        def verdorben(art):
            H2 = copy.deepcopy(H); K2 = H2['koerper']; s = [k for k in K2 if k.get('teil') == 'sonderbau']
            if art == 'S1':
                for k in s:
                    if k['rolle'] in ('haupt', 'anbau'):
                        k['p'] = [[x + 60, y] for x, y in k['p']]
                        if k.get('tuer'): k['tuer'] = [k['tuer'][0] + 60, k['tuer'][1]]
            elif art == 'S2':
                ts = [k for k in s if k['rolle'] == 'mauer' and k.get('tor_seite')]
                ts[0]['p'] = [list(c) for c in shapely.unary_union([Polygon(k['p']) for k in ts]).convex_hull.exterior.coords[:-1]]
                for k in ts[1:]: K2.remove(k)
            elif art == 'S2-Höhe':
                for k in s:
                    if k['rolle'] == 'mauer': k['oben'] = k['unten'] + 2.5
            elif art == 'S3':
                t = next(k for k in s if k['rolle'] == 'turm'); sc = [k for k in s if k['rolle'] == 'schornstein']
                ct, cs = Polygon(t['p']).centroid, Polygon(sc[0]['p']).centroid
                t['p'] = [[x - ct.x + cs.x, y - ct.y + cs.y] for x, y in t['p']]
                for k in sc: k['p'] = [[x - cs.x + ct.x, y - cs.y + ct.y] for x, y in k['p']]
            elif art == 'S3-First':
                for k in s:
                    if k['rolle'] == 'haupt': k['oben'] = k['unten'] + 10.0
            elif art == 'S4':
                g = Polygon(H2['sonder_gelaende']['Kesselhaus']).buffer(-12); K2.append(dict(haus='X', teil='hofbau', rolle='x', p=[list(c) for c in g.exterior.coords[:-1]], unten=3.5, oben=6))
            return H2
        ok = True
        for art in ('S1', 'S2', 'S2-Höhe', 'S3', 'S3-First', 'S4'):
            f, _ = pruefe(verdorben(art), D); an = art[:2] in f; ok &= an
            print('Gegenprobe %s: %s' % (art, 'schlägt an' if an else 'schlägt NICHT an'))
        print('GEGENPROBE: schlägt an' if ok else 'GEGENPROBE: schlägt NICHT an'); sys.exit(0 if ok else 1)
    f, z = pruefe(H, D)
    for s in z: print(s)
    for p in ('S1', 'S2', 'S3', 'S4'): print('%s %s' % (p, 'ok' if p not in f else 'Befunde %d: %s' % (len(f[p]), ' · '.join(f[p][:5]))))
    print('SONDERBAUTEN: ok' if not f else 'SONDERBAUTEN: %d Befunde' % sum(len(v) for v in f.values())); sys.exit(1 if f else 0)
