# AUSBAU-E (Auftrag 2026-11-29-2319-ausbau-e, Bauzettel docs/plan/bauzettel-innen-ab.md): Innenräume in die Probe-Spieldatei.
"""Wird von tools/karte3/welt3.py nur mit INNEN=1 benutzt (zwei Stellen, markiert AUSBAU-E). Ohne Schalter läuft hier nichts – die Ausgabe bleibt byte-gleich.

daten(D, K): Hülle des Kesselhauses ohne Kollision (Wände kommen aus den Innendaten, mit Tür), Bereiche für den Körperpuffer (ix, ir), Innendaten (D['innen']),
             Sprungpunkte „Test: Innen – …“ in der Gruppe „Neu zum Testen“ (die übrigen Punkte dieser Gruppe wandern nach „Getestet (vor dem 29.11.)“).
html(h):     Kern src/k3/innen.js und tools/karte3/innen_motor.js hinter den Motor; sechs Textstellen im Motor (je genau einmal, sonst Abbruch)."""
import json

QUELLE = 'art/karte3/innen/innen-daten.json'
GRUND = ('Innenräume (Probe, Spur E, Grauraum): Wände, Böden und Möbel sind Kästen, Namen in eckigen Klammern sind Platzhalter. Zettel links: Raum, Ebene, was nah ist '
         '(Möbel, Stellflächen). Sichten: 1 von oben und 5 isometrisch (neu, gerade Projektion) blenden drinnen das Dach und alles über Fußhöhe + 2,6 m aus (auch Turm, Schornstein, Kopfbau); '
         '2 Schulter und 3 Brust zeigen das Dach als Decke, die Kamera bleibt an den Wänden. ')
FEHLT = 'Bilder, Glas in den Fenstern, Bild im Fenster (der Fensterblick steht nur als Daten), Läufe der Außentreppe (Sonderbau; begehbar ist nur das Podest auf 6 m von der Wohnung aus), Treppenhaus (der Schnitt springt von der Haustür in die Wohnung), Tor für Autos, Leute und Polizei drinnen, Überfall-Ablauf (Spur A), Einrichten, Kneipe und Lagerhalle; Aussehen und Namen: Platzhalter.'
# AUSBAU-E Nachtarbeit N1: Texte der weiteren Vorlagen (je Vorlage: vor der Tür, drinnen)
SOLL_VORLAGE = {
    'altbauwohnung': ('Altbauwohnung (Vorlage, Schnitt) im Gründerzeithaus: an die Haustür – Blende, du stehst im Treppenhaus (Treppe als Kasten, nicht begehbar), rechts die Wohnungstür. Die Wohnung gilt als 1. Obergeschoss (Fensterblick als Daten). Hinaus: an die Haustür innen – 1,6 m vor derselben Tür, Blick auf die Straße.',
                      'Altbauwohnung, Flur: vorn Wohnzimmer und Schlafzimmer (Fenster zur Straße, blau), hinten Küche und Bad (Fenster zum Hof) und Kammer ohne Fenster (Versteck, Lager). Stellflächen: Bett, Kleiderschrank, Sofa, Tisch, Küchenzeile, Bad, Versteck, freie Fläche. Türen 1,3 m breit (Spielmaß).'),
    'plattenwohnung': ('Plattenwohnung (Vorlage, Schnitt) im Plattenriegel: an die Haustür – Blende, du stehst im Treppenhaus, rechts die Wohnungstür. 3-Raum-Wohnung 6 × 12 m, gilt als 2. Geschoss. Hinaus an der Haustür innen.',
                       'Plattenwohnung, Flur: vorn Wohnzimmer (Fenster zur Straße) mit Tür zur Küche, innen Bad und Abstellraum ohne Fenster (Platz Growhaus), hinten Schlaf- und Kinderzimmer. Lichte Höhe 2,6 m.'),
    'garage-werkstatt': ('Garage oder Werkstatt (Vorlage, Schnitt) im Hofbau (Laden L238): an die Tür – Blende, drinnen Stellplatz für ein Auto (Fläche), Werkbank, Werkzeugschrank, hinten ein Lager. Ein Tor für Autos gibt es noch nicht (Frage).',
                         'Werkstatt drinnen: Stellplatz Auto, Werkbank, Werkzeugschrank, Tür zum Lager hinten rechts.'),
    'keller': ('Keller (Vorlage, Schnitt) unter einem Gründerzeithaus: an die Haustür – Blende, du stehst im Kellergang (die Kellertreppe spart der Schnitt). Rechts drei Verschläge, hinten der Kellerraum ohne Fenster (Platz Labor). Raumhöhe 2,3 m.',
               'Kellergang: Türen zu drei Verschlägen (Lagerplätze) und hinten zum Kellerraum (Platz Labor, von keinem Fenster und nicht von der Tür aus zu sehen). Ein Kellerfenster zur Straße knapp unter der Decke.')}


SOLL_VORLAGE.update({     # AUSBAU-E Nachtarbeit N2: nahtlose Räume (vor der Tür, drinnen; von oben und isometrisch: gemeinsamer Text)
    'kneipe': ('Kneipe (Vorlage, nahtlos) im Altstadthaus: geh durch die Kneipentür hinein – kein Schnitt, die Kamera bleibt. Von oben und isometrisch blenden Dach und obere Stockwerke über Fußhöhe + 2,6 m aus; Schulter und Brust zeigen die Decke über dem Erdgeschoss. Fenster der Front sind offen (Blick auf die echte Straße). Wieder hinaus durch dieselbe Tür.',
               'Kneipe, Gastraum: Tresen mit Kasse (orange), drei Tische, Automat, Plätze für Gäste (grün) und Personal (blau); hinten Toiletten und Lager. Stellflächen gelb/grün/blau auf dem Boden.'),
    'lagerhalle': ('Lagerhalle am Hafen (Vorlage, nahtlos): durch die Hallentür hinein – kein Schnitt. Eine Halle bis unters Dach (9 m), sechs Hochregale, Lagerflächen, Plätze für Wachen, Büro mit Tresorplatz vorn rechts. Von oben und isometrisch wird über Fußhöhe + 2,6 m geschnitten (auch die Oberlichter auf dem Dach).',
                   'Lagerhalle drinnen: Hochregale (5 m) in zwei Blöcken, dazwischen Lagerflächen; Büro vorn rechts (Tür innen), Wachen-Plätze als Daten. Kein Tor für Autos (Frage).')})


def soll_text(o):
    if o['id'] in SOLL: return SOLL[o['id']]
    t = SOLL_VORLAGE[o['vorlage']]; return t[0] if o['id'].endswith('_tuer') or o['id'].endswith('_oben') or o['id'].endswith('_iso') else t[1]
SOLL = {
    'k_tuer': 'Kesselhaus (nahtlos): geh durch die Tür im vorderen Anbau (1,6 m breit) hinein – kein Schnitt, die Kamera bleibt. Drinnen Vorraum, durch das Tor die Halle mit Dampfmaschine und Schwungrad, '
              'sechs gelbe Stellflächen (Lagerplatz), hinten links die Treppe zur Empore (6 m), rechts hinten in der Ecke an der Fensterwand des Flügels der Wohnbereich auf der Empore. Wieder hinaus durch dieselbe Tür.',
    'k_halle': 'Kesselhaus, Halle unten. Lauf herum: Wände, Säulen, Maschine sperren; unter der Empore (Umlauf 2 m breit) kannst du gehen. Sieh dir alle Sichten an (1, 2, 3, 5).',
    'k_treppe': 'Kesselhaus, Fuß der Treppe (6 m auf 10 m, 31°): geradeaus hinauf auf die Empore; seitlich sperren die Wangen, unter die Treppe kommt man nicht. Oben über die hintere Empore nach rechts in den Wohnbereich (Bett, Sofa, Tisch, Küchenzeile als Kästen) an die Fenster der Fensterwand.',
    'k_empore': 'Kesselhaus, Wohnbereich in der Ecke der Empore (6 m) an der Fensterwand des Flügels mit zwei Fenstern und dazwischen der Tür zur Außentreppe (Lauf 4: hinaus aufs Podest auf 6 m; die Läufe hinunter fehlen noch, Sonderbau): Geländer 1 m an allen freien Kanten, herunter nur über die Treppe innen. Blick über das Geländer auf Maschine und Lagerplatz; Schalttafeln an der Rückwand der Empore.',
    'k_iso': 'Kesselhaus in Sicht 5 (isometrisch): gerade Projektion von schräg oben, Q/E oder Maus drehen, Mausrad zoomt. Dach weg, Wände bei Fußhöhe + 2,6 m abgeschnitten (auch Turm, Kopfbau, Schornstein); geh die Treppe hinauf – der Schnitt steigt mit.',
    'k_oben': 'Kesselhaus in Sicht 1 (von oben): Dach und Empore über dir ausgeblendet; auf der Empore siehst du sie wieder. Draußen ist alles wie vorher.',
    'l_tuer': 'Laden mit Hinterzimmer (Vorlage, mit Schnitt): geh an die Ladentür – kurze Blende (0,3 s), dann stehst du im Verkaufsraum hinter der Tür, Blick in den Raum. Der Raum liegt an eigenem Ort (400 m über der Tür, Boden dunkel), fast ganz auf dem Grundriss des Hauses (eine Ecke des schrägen Hauses 0,4 m darüber). Zurück: an die Tür innen – du stehst 1,6 m vor derselben Tür, Blick auf die Straße.',
    'l_verkauf': 'Laden, Verkaufsraum: Tresen mit Kasse (oranger Kasten), zwei Vitrinen mit Auslage (gelb), Regal links (seine Auslage nur als Daten), Kundenplätze (grün), hinter dem Tresen Platz für das Personal (blau); der stille Alarm sitzt unter dem Tresen (nur Daten). Tür zum Hinterzimmer hinten rechts.',
    'l_hinten': 'Laden, Hinterzimmer: Tresorplatz (rot) in der Ecke, Lagerplatz, Tisch, Regal. Durch die Tür nach vorn in den Verkaufsraum.',
    'l_iso': 'Laden in Sicht 5 (isometrisch): Decke weg, Wände bei Fußhöhe + 2,6 m abgeschnitten.'}
SOLL.update({     # AUSBAU-E Lauf 4 (N6a): Außentreppe – Podest auf 6 m und Tür in den Wohnbereich
    'k_aussentreppe': 'Kesselhaus, Außentreppe oben: du stehst draußen auf dem Podest (6 m, Stahlgerüst des Sonderbaus) vor der zweiten Tür. Geh durch die Tür (1,3 m) in den Wohnbereich – '
                      'nahtlos, kein Schnitt; drinnen blenden von oben und isometrisch Dach und alles über Fußhöhe + 2,6 m aus. Wieder hinaus aufs Podest: Geländer 1 m an den freien Kanten (Platzhalter), '
                      'du fällst nicht. Die Läufe hinunter zum Hof fehlen noch (gehören zum Sonderbau, Auftrag an den Karten-Chat).'})
SOLL.update({     # AUSBAU-E Lauf 3: Behebung des zweiten Prüfers N4a/N5
    'k_naht': 'Kesselhaus, Empore: du stehst genau auf der Naht zweier Emporenplatten, an der die Figur vorher 6 m tief durchfallen konnte (Befund 14). Lauf im Zickzack über die Naht hin und her – du bleibst oben.',
    'k_treppe_oben': 'Kesselhaus, oben an der Treppe (Sicht 2): dreh dich mit der Maus einmal ganz herum. Rückt die Kamera an Wange oder Wand, hebt sie sich weich (0,6 s) über den Kopf und schaut von oben auf die Figur; '
                     'vorher blieb sie hier am Kopf, weil die Empore daneben als Decke galt (Befund 3). Geh rückwärts an eine Wand: kein Sprung der Kamera.'})


def daten(D, K):
    I = json.load(open(QUELLE))
    for ir, r in enumerate(I['raeume']):
        if r['art'] != 'nahtlos': continue
        idx = {}
        # AUSBAU-E Nachtarbeit N2: Hülle in gewöhnlichen Häusern – Körper der Karte mit n = Haus-Id (haeuser_probe.py), beim Kesselhaus n = S-Kesselhaus
        name = 'S-Kesselhaus' if r['id'] == 'kesselhaus' else r['haus']
        for i, k in enumerate(K['koerper']):
            if k.get('n') != name: continue
            for j, h in enumerate(r['huelle']):
                if k['p'] == h['p'] and j not in idx: idx[j] = i
            for h in r['aufsatz']:
                if k['p'] == h['p']: D['haus'][i]['ix'] = 2; D['haus'][i]['ir'] = ir
            for h in r.get('nachbarn', []):
                if k['p'] == h['p'] and not D['haus'][i].get('ix'): D['haus'][i]['ix'] = 3; D['haus'][i]['ir'] = ir      # Nachbarteile: von oben und isometrisch über der Schnitthöhe weg
        assert len(idx) == len(r['huelle']), 'Hülle des Raums %s nicht in der Karte gefunden (%d von %d)' % (r['id'], len(idx), len(r['huelle']))
        for j, i in idx.items(): D['haus'][i]['k'] = 0; D['haus'][i]['ix'] = 1; D['haus'][i]['ir'] = ir      # Kollision der Hülle aus; Wände aus den Innendaten
        for w in r['waende']: w['h'] = idx[w['rolle']]
    D['innen'] = I
    for o in D['orte']:
        if o.get('k') == 'Neu zum Testen': o['k'] = 'Getestet (vor dem 29.11.)'; o['neu'] = 0
    neu = []
    for o in I['orte']:
        q = dict(n=o['n'], x=o['x'], z=o['z'], blick=o['blick'], fest=1, neu=1, k='Neu zum Testen', soll=GRUND + 'Hier: ' + soll_text(o), fehlt=FEHLT)
        if 'ebene_y' in o: q['innen_y'] = o['ebene_y']
        if 'sicht' in o: q['sicht'] = o['sicht']
        neu.append(q)
    D['orte'][1:1] = neu


HAKEN = [   # (Stelle im Motor, Ersatz) – jede genau einmal
    ('for(const h of D.haus){SH=h.sh||null;', 'for(const h of D.haus){const _ie0=k.length;SH=h.sh||null;'),
    ('lauf+=l}\n  if(h.r3){', 'lauf+=l}\n  const _ie1=k.length;if(h.r3){'),
    ('else for(const q of d)ve(q[0],top,q[1],0,-100,dc,ton)}\n // Schornstein', 'else for(const q of d)ve(q[0],top,q[1],0,-100,dc,ton);if(window.__innenBereich)__innenBereich(h,_ie0,_ie1,k.length)}\n // Schornstein'),
    ('setz(P_FARBE);kr(P_FARBE);gl.bindVertexArray(koerper.vao);gl.drawArrays(gl.TRIANGLES,0,koerper.n);rufe++;',
     'setz(P_FARBE);kr(P_FARBE);gl.bindVertexArray(koerper.vao);if(window.__innenKoerper)rufe+=__innenKoerper(setz,kr);else{gl.drawArrays(gl.TRIANGLES,0,koerper.n);rufe++}'),
    ('const ex=tp[0]-r[0]*A*k,ez=tp[2]-r[2]*A*k;eye=[ex,Math.max(bodenY(ex,ez,steht)+.35,tp[1]-r[1]*A*k),ez];fov=1.12}',
     'if(window.__innenKamK)k=__innenKamK(tp,r,A,k);const ex=tp[0]-r[0]*A*k,ez=tp[2]-r[2]*A*k;eye=[ex,Math.max(bodenY(ex,ez,steht)+.35,tp[1]-r[1]*A*k),ez];if(window.__innenKamY)eye[1]=__innenKamY(eye,steht);fov=1.12}'),
    ('VP=mul(persp(fov,w/h,kam.modus===0?Math.max(.5,hO*.02):.3,kam.modus===0?hO+400:7000),lookAt(eye,ziel,auf));',
     'VP=window.__innenVP&&kam.modus===4?__innenVP(w,h):mul(persp(fov,w/h,kam.modus===0?Math.max(.5,hO*.02):.3,kam.modus===0?hO+400:7000),lookAt(eye,ziel,auf));'),
    # AUSBAU-E Nachtarbeit N4a: Schulterkamera an der Wand hebt sich (Kern kameraNah), nur zu Fuß in Sicht 2
    ('ziel=[eye[0]+r[0],eye[1]+r[1],eye[2]+r[2]]}', 'ziel=[eye[0]+r[0],eye[1]+r[1],eye[2]+r[2]];if(window.__innenZiel&&kam.modus===1&&!imAuto)ziel=__innenZiel(r,ziel)}'),
]


def html(h):
    for alt, neu in HAKEN:
        assert h.count(alt) == 1, 'Haken im Motor nicht genau einmal gefunden: ' + alt[:60]
        h = h.replace(alt, neu)
    js = open('src/k3/innen.js').read() + '\n;' + open('tools/karte3/innen_motor.js').read()
    i = h.rindex('</body></html>')
    return h[:i] + '<script>' + js + '</script>' + h[i:]
