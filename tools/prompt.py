# THE BLOCK – Prompt-Bausteine für fal (12.11.2026, 5:47). Auftrag: „bessere Prompts formulieren, basierend auf unserem Stilplan und den Hauptinspirationen“.
# Aufruf: python3 tools/prompt.py figur <nr|name> [staerke]      Staerke: deutlich (Standard) | stark | mix
#         python3 tools/prompt.py teile                           Text für das Teileblatt (Bearbeitung des abgenommenen Ankers)
#         python3 tools/prompt.py liste                           alle Typen
#         python3 tools/prompt.py doc                             schreibt docs/plan/typen.md aus daten/typen.json
# Jeder Prompt wird aus denselben festen Bausteinen gebaut (Stil-Leitbild Abschnitt 2 bis 4). Es wird nichts generiert – der Text geht erst nach Rückfrage an fal.
# Regel: Die Hauptinspirationen stehen nie mit Namen im Prompt und gehen nie als Bild mit; im Prompt stehen ihre Merkmale.
import sys, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
T = json.load(open('daten/typen.json'))

# ---- Schicht 1: Zeichenweise (Stil-Leitbild 2: unsere Hände, Bild A)
ZEICHNUNG = ("Drawing technique: hand-drawn with colored pencils and black ink marker on off-white paper. Visible pencil hatching in one direction, paper grain showing through, "
             "slightly wobbly lines. Use the attached images ONLY for this drawing technique (same artist, same pencils), not for their subject or proportions.")
# ---- Schicht 2: Form – der „verzerrte Großstadt-Realismus“ der Hauptinspirationen (Stil-Leitbild 2, Nachtrag 1:51)
FORM = dict(
    deutlich=("Stylization: distorted urban realism, clearly exaggerated like a late-90s street-basketball and hip-hop fighting game character sheet. Head slightly oversized with a heavy jaw and a strong, "
              "readable expression; very broad shoulders and long arms; HUGE hands (about one and a half times natural size) with thick fingers; HUGE chunky shoes; baggy clothes with big folds; "
              "body about six heads tall. Never a neutral, handsome or model face."),
    stark=("Stylization: strongly distorted urban realism, exaggerated like a caricature from a late-90s street-basketball and hip-hop fighting game. Oversized head with massive jaw and a loud expression; "
           "enormous shoulders, very long arms hanging low; GIANT hands (twice natural size) with thick knuckles; GIANT chunky shoes; extremely baggy clothes with heavy folds; body about five heads tall, "
           "small waist, wide stance. Never a neutral, handsome or model face."))
# ---- Schicht 3: Auftritt (laut, selbstbewusst, harte Kontur, Farbe knallt)
AUFTRITT = ("Attitude: loud and self-confident street swagger – chin up, chest out, shoulders rolled, weight on one leg, a look that says 'what do you want'. "
            "Outline: one bold, thick black marker contour around the whole figure like a die-cut sticker, thinner ink lines inside. "
            "Color: saturated, loud 1990s colors on clothing (color blocking, neon accents, shiny fabric highlights) against dirty, muted skin and shadows; a few ink splatters and marker scuffs on the paper around the figure.")
# ---- Schicht 4: Zeit und Ort
ORT = ("Time and place: a rough German big-city neighbourhood in the mid 1990s (Hamburg-like port city, tower-block estates, kiosks, D-Mark). German and European street fashion of the time, "
       "NOT New York: bomber jackets, shiny shell-suit tracksuits, baggy jeans, platform sneakers, bum bags, gold chains, undercuts, bleached tips, mullets, moustaches, kiosk plastic bags.")
# ---- Blatt für Papierfiguren (drei Ansichten, schneidbar)
BLATT = ("Sheet: character sheet with three full-body views of the SAME character side by side in one row: LEFT front view, MIDDLE strict side view facing right in clean profile, RIGHT back view. "
         "Same height, feet on one baseline, generous empty paper between the figures, nothing overlapping. Every view keeps the swagger, the stance and the face of the character.")
# ---- Teileblatt für den Gelenk-Weg: entsteht später als Bearbeitung des abgenommenen Ankers (gleiche Figur, neutrale Haltung)
TEILE = ("Redraw this exact character, same drawing, same proportions, same clothes, same face, in a neutral pose for a cut-out paper puppet: arms held away from the body, legs apart, "
         "every limb clearly separated with empty paper between (head, torso, upper arms, forearms, hands, thighs, shins, feet can be cut apart). Keep the bold outline and all character details.")
# ---- Fratze (Entscheidung 12.11., 6:06: drei gezeigte Gesichter als Vorbild, „bisschen Beavis and Butt-Head auch, das Abgefuckte nicht vergessen“).
# Nur die Merkmale; die Bilder selbst und Namen gehen nie an den Generator.
FRATZE = ("Face: grotesque underground-comic caricature, ugly on purpose. Misshapen skull (too long, lumpy or lopsided), face asymmetric as if slightly melted. Sunken eyes with heavy dark purple bags, "
          "bulging bloodshot eyeballs with small pupils, one eye bigger than the other, drooping lids. Big ugly nose. Twisted lopsided mouth with gums showing, crooked yellow gapped teeth, overbite or underbite. "
          "Sickly waxy yellowish skin with greasy highlights, sweat, pimples and scabs. Hair like a stiff brush, every strand scratched in. Expression: a dopey slack-jawed 90s-slacker stare mixed with menace.")
HAENDE = ("Hands: BOTH hands fully visible in every view, never in pockets, never hidden. Giant, veiny, with nicotine-yellow fingertips, dirty chipped nails and scabbed knuckles, drawn with as much detail as the face, "
          "exactly like the hands in the attached reference images.")
ABGEFUCKT = "Condition: worn-out and filthy – stains, cigarette burns and loose threads on the clothes, scuffed shoes, bruises, a plaster, stubble. Nothing clean, nothing pretty, nothing cute."
# ---- Temperament (NPC-System 3): Das Gesicht zeigt es schon in Ruhe. Idee des Projektinhabers 12.11., 5:56.
GESICHT = dict(mutig="Temperament: bold. Resting face: open steady stare, chin forward, one corner of the mouth up.",
               aggressiv="Temperament: aggressive. Resting face: brows pulled together, jaw clenched, teeth half showing, looking up from under the brow.",
               neugierig="Temperament: curious. Resting face: one eyebrow raised, head slightly tilted, alert eyes, half a grin.",
               **{'ängstlich': "Temperament: anxious. Resting face: wide eyes, neck pulled in, thin pressed lips, glancing sideways."})
# ---- Ausdrucksblatt: derselbe Kopf in sechs Ausdrücken (als Bearbeitung des abgenommenen Ankers); bei Figuren aus Teilen wird nur der Kopf getauscht
AUSDRUCK = ("Expression sheet of this exact character's HEAD only, same drawing, same proportions, same face, front view: six heads in two rows of three, evenly spaced on plain off-white paper. "
            "Top row: 1 resting face as in the reference, 2 talking with open mouth, 3 laughing or grinning. Bottom row: 4 furious and shouting, 5 startled and scared, 6 in pain with eyes squeezed shut. "
            "Each expression clearly exaggerated and readable from far away. Same head size and position in each cell, same neck line at the bottom (the heads are swapped on one body).")
# ---- Mischung (Entscheidung 12.11., 12:12): „Eine Mischung aus 1 und 2 und unserem Hip-Hop-Zeichenstil“ – zwischen dem zahmen Bild A und der Fratze von Bild B,
# dazu ein weiteres gezeigtes Vorbild (kratziger Federstrich); nur Merkmale, kein Bild, kein Name.
FRATZE_MIX = ("Face: an ugly-on-purpose underground-comic caricature of a REAL street guy – still a human you could meet at the kiosk, not a zombie or monster. Slightly lopsided long skull, heavy jaw, big ugly nose with large nostrils, "
              "tired eyes with dark bags and heavy drooping lids (normal-sized eyeballs, a little bloodshot), crooked yellowish gapped teeth showing in a lopsided mouth, greasy skin with pimples, stubble and a scab. "
              "Expression: dopey, slack-jawed 90s slacker – half bored, half looking for trouble.")
KRATZ = ("Line: nervous, scratchy pen line. Every hair is its own single stroke – spiky hair, stubble dots on chin and neck, hairs on forearms and knuckles. A few sweat drops on the face. Lumpy knuckles, wrinkles at every joint. "
         "A small scribbled home-made tattoo on the back of one hand.")
GERADE = "Camera: straight orthographic view at eye level, no perspective, no view from below; head level in every view (profile looks straight ahead); shoes big but at most one and a half times natural size."
FORM['mix'] = ("Stylization: distorted urban realism like a late-90s street-basketball and hip-hop fighting game character sheet, clearly exaggerated but believable. Head oversized with a heavy jaw; very broad shoulders, "
               "long arms hanging low; HUGE hands (about one and three quarter times natural size) with thick fingers; big chunky shoes; very baggy clothes with heavy folds; body about five and a half heads tall, wide stance. "
               "Never a neutral, handsome or model face.")

VERBOTE = "Rules: plain off-white paper background, no scenery, no ground shadow, no frame, no text, no labels, no numbers, no logos, no brand marks, no lettering on clothing, no real person, no existing game or cartoon character, no extremist or banned symbols."

# ---- Richtung „wie die Hände“ (Entscheidung 12.11., 12:26): realistisch, keine Außenkontur, nur die Gesichter etwas übertrieben („verzogen“).
ZEICHNUNG_H = ("Drawing technique: exactly like the attached reference drawings of hands (same artist, same pencils, same paper): a realistic, slightly exaggerated colored-pencil drawing on off-white paper. "
               "Thin, searching graphite and dark pencil lines, fine hatching that follows the form, skin in muted greys, pinks and ochres with color only as small accents, lots of untouched white paper, edges fading out loosely. "
               "NO thick black outline, NO marker contour, NO sticker edge, NO flat color areas, NO cartoon shading. Use the attached images only for technique and level of realism, not for their subject.")
KOPF_FORM = dict(
    a=("Face: drawn from life with correct anatomy first, then every feature pushed about 15 percent: the jaw a little heavier, the nose a little longer, the ears a little bigger, the lids a little heavier, "
       "the mouth a little more crooked. It must still pass as a real person at first glance and look slightly off at the second."),
    b=("Face: a 1990s hip-hop magazine caricature drawn by a realist: anatomy, skin and light fully realistic, but TWO features clearly exaggerated – a long heavy lantern jaw and big sticking-out ears – "
       "plus sleepy half-closed lids. Everything else true to life. Big-headed, small neck is NOT wanted; the head keeps natural proportions to the shoulders."),
    c=("Face: a warped, pulled face – realistic skin and detail, but the whole face slightly skewed as if stretched sideways: one eye sitting lower than the other, the nose bent, the mouth dragged to one side, "
       "a long uneven skull, one cheek hollow. Ugly in a human way, like a face you remember from the kiosk, never a monster, never a zombie, no bulging eyeballs."))
KOPF_DETAIL = ("Detail like on the reference hands: pores, stubble dots, a scab, a few pimples, greasy shine on the forehead, chapped lips, yellowish crooked teeth with a gap just showing, tired reddish eye rims, single hairs drawn one by one.")
KOPF_BLATT = "Sheet: ONE head and shoulders only, three-quarter front view, eye level, centered, the shoulders and collar fading out into loose pencil strokes and white paper. Nothing else on the sheet."


def kopf(wer, form='a'):
    t = typ(wer)
    look = t.get('kopf_en') or t['look_en'].split(' Stance:')[0]
    return '\n\n'.join([ZEICHNUNG_H, 'Subject: the head of ONE fictional character. ' + look, KOPF_FORM[form], GESICHT[t['temperament']], KOPF_DETAIL, ORT, KOPF_BLATT, VERBOTE])

# ---- Ganzer Körper zum abgenommenen Kopf (12.11., 12:45): Stil der Hände, Körper realistisch, nur das Gesicht übertrieben
KOERPER_H = ("Redraw the person from the FIRST attached image (head and shoulders) as a full-body character sheet. Keep the face, its exaggerated features (long heavy lantern jaw, big sticking-out ears, "
             "sleepy half-closed lids, scowl, gap tooth), the hair and the skin colors exactly as in the first image. Drawing technique and color strength exactly like the attached drawings of hands "
             "(same artist): colored pencil on off-white paper, dark pencil contour lines of the same weight as on the hands, hatching that follows the form, rich warm saturated colors, NOT pale; "
             "no thick marker sticker outline, no flat cartoon color.")
KOERPER_FORM = ("Body: realistic adult proportions, about seven and a half heads tall, a lean wiry build with slightly broad bony shoulders. ONLY the face is exaggerated; the body is true to life. "
                "Hands realistic and slightly large, clearly visible at the sides, drawn with the same detail as the reference hands (knuckles, veins, dirty nails, nicotine-yellow fingertips).")
KOERPER_BLATT = ("Sheet: three full-body views of the SAME person side by side in one row, straight orthographic view at eye level, no perspective from below: LEFT front view, MIDDLE strict side view "
                 "facing right in clean profile, RIGHT back view. Relaxed standing pose with weight on one leg, arms hanging slightly away from the body, both hands visible in every view. "
                 "Same height, feet on one baseline, generous empty paper between the figures, clothing and accessories identical in every view.")
KOERPER_ZUSTAND = "Condition: worn and grimy, not cartoonish: stains and a cigarette burn on the jacket, scuffed shoes, a frayed hem, stubble, a small scab. Nothing clean or new."


def koerper(wer):
    t = typ(wer)
    kleid = t['look_en'].split(' Stance:')[0]
    return '\n\n'.join([KOERPER_H, 'Clothing: ' + kleid, KOERPER_FORM, KOERPER_ZUSTAND, ORT, KOERPER_BLATT, VERBOTE])

# ---- Art Direction „German 90s Underground – Hand-drawn Gross-Up Realism“ (Paket des Projektinhabers, 12.11., 12:59; Entscheidung 13:11)
AD_STIL = ("Style: German 90s underground comic art, hand-drawn gross-up realism, as if a talented German underground comic artist in 1997 drew it by hand with wooden colored pencils, "
           "graphite and pencil on slightly cream drawing paper. Clear, confident, organic pencil contours with variable line weight and a few controlled double lines; visible pencil hatching and "
           "cross-hatching; individual colored-pencil strokes and layers; graphite shadows; subtle paper grain. Precise and readable, NOT washed out, NOT faded sepia, NOT messy sketch noise. "
           "Use the attached images only as style anchors (technique, color strength, level of grotesque detail), never copy their people.")
AD_FARBE = ("Color: cream and yellowed paper, earthy browns and greys, matte olive green, dusty red, muted blue, warm uneven skin tones; stronger accent colors only on clothing details, "
            "jewellery and signs. A little stronger and clearer than a pale vintage drawing.")
AD_FIGUR = ("Character: a believable human drawn as a grotesque, deliberately exaggerated caricature, never a fantasy monster. The WHOLE person is exaggerated: body build (very skinny or very "
            "heavy, hunched, sagging), posture and attitude, and the face – oversized nose, ears, chin and mouth, heavy bags under the eyes, drooping lids, asymmetric features. "
            "Gross-up detail: pores, wrinkles, greasy skin, pimples, blackheads, scars, stubble and single hairs, crooked damaged teeth, dirty fingernails. Believable hands, clothes and posture.")
AD_LESBAR = ("Game readability: instantly recognisable silhouette, clear separation from the background, readable clothing and accessories, consistent perspective, enough contrast.")
AD_ORT = ("Setting: Germany in the mid 1990s, a rough big-city neighbourhood (tower-block estate, kiosk, port city), German street culture with a German take on 90s hip-hop – "
          "local crews, writers, tracksuits, bomber jackets, baggy jeans, caps, gold chains, 90s sneakers. Not an American gangster world.")
AD_NEIN = ("Avoid: Disney or Pixar look, anime proportions, flat vector design, smooth digital airbrush, photoreal 3D render, glossy game art, generic AI cartoon look, pale washed-out "
           "vintage look, uncontrolled sketch noise, modern clothing or technology, text, labels, logos, brand marks, real persons, existing characters, extremist or banned symbols.")
KONZEPT_BLATT = ("Sheet: character design sheet for ONE person on cream paper. Top row: the full body twice, front view and strict side view facing right, standing at eye level, both hands "
                 "visible, feet on one baseline. Bottom row: two big gross-up head studies of the same person, very close, slightly from below: three-quarter front and profile. "
                 "Same person, same clothes in every drawing, generous paper between the drawings.")


def konzept(wer):
    t = typ(wer)
    wer_en = t.get('konzept_en') or t['look_en'].split(' Stance:')[0]
    return '\n\n'.join([AD_STIL, 'Subject: ' + wer_en, AD_FIGUR, AD_FARBE, AD_ORT, AD_LESBAR, KONZEPT_BLATT, AD_NEIN])


def typ(wer):
    for t in T['typen']:
        if str(t['nr']) == str(wer) or t['name'].lower() == str(wer).lower() or t.get('kurz') == wer: return t
    raise SystemExit('Typ nicht gefunden: %s' % wer)


def figur(wer, staerke='deutlich'):
    t = typ(wer)
    if not t.get('look_en'): raise SystemExit('Für „%s“ gibt es noch keinen englischen Look-Text (look_en in daten/typen.json).' % t['name'])
    mix = staerke == 'mix'
    return '\n\n'.join([ZEICHNUNG, 'Subject: ONE fictional character. ' + t['look_en'], FRATZE_MIX if mix else FRATZE, GESICHT[t['temperament']], HAENDE, ABGEFUCKT, FORM[staerke], AUFTRITT] + ([KRATZ] if mix else []) + [ORT, BLATT] + ([GERADE] if mix else []) + [VERBOTE])


if __name__ == '__main__':
    a = sys.argv[1:] or ['liste']
    if a[0] == 'konzept': print(konzept(a[1]))
    elif a[0] == 'koerper': print(koerper(a[1]))
    elif a[0] == 'kopf': print(kopf(a[1], a[2] if len(a) > 2 else 'a'))
    elif a[0] == 'figur': print(figur(a[1], a[2] if len(a) > 2 else 'deutlich'))
    elif a[0] == 'ausdruck': print(AUSDRUCK + '\n\n' + VERBOTE)
    elif a[0] == 'teile': print(TEILE + '\n\n' + VERBOTE)
    elif a[0] == 'liste':
        for t in T['typen']: print('%2d %-34s %s' % (t['nr'], t['name'], '(Prompt fertig)' if t.get('look_en') else ''))
    elif a[0] == 'doc':
        md = ['# THE BLOCK – Typenliste der Figuren (Vorschlag 3, 12.11.2026, 5:56)', '',
              '**Neu in Vorschlag 3:** Temperament je Typ und Ausdrucksblatt. **Seit Vorschlag 2:** Looks an die Hauptinspirationen und die 90er angepasst (Auftrag 5:47: „Passe die Looks an die Inspirationen und an die 90er an“). Jeder Typ hat jetzt ein lautes Erkennungszeichen, Farben und eine Haltung. Erzeugt aus `daten/typen.json` mit `python3 tools/prompt.py doc`.',
              '**Alles hier ist Vorschlag von Claude; der Projektinhaber streicht, ändert und ergänzt.** Namen sind Arbeitstitel. Keine echten Personen, keine Marken.', '',
              'Jeder Typ gibt es als Mann und Frau, wo es passt, und in zwei bis drei Fassungen (Kopf, Farben). Herkunft gemischt nach Viertel als Fassungen, nicht als eigene Typen.', '',
              '| Nr. | Typ (Arbeitstitel) | Alter | Wo vor allem | Look der 90er: Kleidung, Farben, Erkennungszeichen | Haltung | Temperament (meist, auch) | Wann | Gruppe in der Belegung |', '|---|---|---|---|---|---|---|---|---|']
        md += ['| %d | %s | %s | %s | %s | %s | %s, %s | %s | %s |' % (t['nr'], t['name'], t['alter'], t['wo'], t['look'], t['haltung'], t['temperament'], t['temperament_auch'], t['wann'], t['gruppe']) for t in T['typen']]
        md += ['', '## Temperament und Gesicht (Idee des Projektinhabers, 12.11., 5:56)', '', 'Das NPC-System kennt vier Temperamente (mutig, ängstlich, neugierig, aggressiv); sie steuern, wie eine Figur auf Ereignisse reagiert. **Das Gesicht zeigt das Temperament schon in Ruhe**, und zu jedem Kopf gibt es ein Blatt mit sechs Ausdrücken. So sieht man einer Figur an, wie sie reagieren wird – und sieht die Reaktion dann auch.', '',
               '| Temperament | Gesicht in Ruhe |', '|---|---|'] + ['| %s | %s |' % kv for kv in T['temperamente']['gesicht'].items()]
        md += ['', 'Sechs Ausdrücke je Kopf: ' + ', '.join(T['temperamente']['ausdruecke']) + '. Bei Figuren aus Teilen wird nur der Kopf getauscht: ein Blatt je Kopf statt neuer Figuren. Das zweite Temperament eines Typs ist ein zweiter Kopf auf demselben Körper.', '',
               'Die Zuordnung der Temperamente zu den Typen ist ein Vorschlag von Claude.']
        g = {}
        for t in T['typen']:
            for x in t['gruppe'].split(', '): g.setdefault(x, []).append(str(t['nr']))
        md += ['', '## Übersetzung der Gruppen aus San Andreas', '', '| Gruppe (Belegung) | Unsere Typen |', '|---|---|'] + ['| %s | %s |' % (k, ', '.join(v)) for k, v in sorted(g.items())]
        md += ['', '## Reihenfolge (erster Schnitt)', 'Zuerst die sechs, die man am häufigsten sieht und die die Viertel tragen: ' + ', '.join('%s (%d)' % (t['name'], t['nr']) for t in T['typen'] if t.get('schnitt1')) + '.', '',
               '## Offen', '- Welche Typen fehlen, welche sind zu viel, welche heißen bei dir anders?', '- Sprüche und Slang je Typ kommen vom Projektinhaber.', '']
        open('docs/plan/typen.md', 'w').write('\n'.join(md)); print('docs/plan/typen.md geschrieben:', len(T['typen']), 'Typen')

# ==== Stufe 0 (12.11., 13:39): Look abgenommen – ChatGPT-Prompts (docs/plan/art-direction/IMAGE_PROMPTS.md) als Grundlage, deutsch ====
AD_TECHNIK_DE = ("Handgezeichnete Underground-Comic-Illustration der deutschen 90er im Stil der angehängten Referenzbilder: präzise Bleistiftkonturen, Holzbuntstifte, "
                 "Graphitschraffuren, sichtbare Papierkörnung, cremefarbenes Zeichenpapier, klar, kontrastreich, gedämpfte aber gut lesbare Farben, grotesk-realistische Details.")
# Entscheidung 12.11., 13:51: echte Marken „vorerst kein Problem, sogar cool für die kreative Atmosphäre“ → nicht mehr verboten (vor einer Veröffentlichung ersetzen).
# Immer verboten bleiben: echte Personen, verbotene/extremistische Symbole.
AD_MARKEN_DE = "Keine echten Personen, keine verbotenen oder extremistischen Symbole."
AD_NEIN_DE = ("Negativvorgaben: Keine modernen Smartphones, keine Flachbildschirme, keine modernen Autos, keine aktuelle Streetwear, keine amerikanischen Vorstadthäuser, "
              "keine generische US-Gangsterästhetik, kein Anime, kein Pixar-/Disney-Look, keine Vektorillustration, kein 3D-Render, keine glatte Airbrush-Optik, "
              "kein verwaschener Sepia-Filter, keine unleserlichen überladenen Details.")
# Referenzbilder (fal-Links): Typenblatt, Weltblatt, Hand; die sieben abgenommenen Bilder
REF = dict(blatt='https://v3b.fal.media/files/b/0ab22bf2/sSNPfVYxtH1A6bC_tDHby_OQWl7Lu2.png', typen='https://v3b.fal.media/files/b/0ab22b23/wgjKGZbJq49t9WD31TSuS_vorlage_02_typen.webp',
           welt='https://v3b.fal.media/files/b/0ab22b2f/m1cIatiUljV-JFlUeKnC8_vorlage_03_welt.webp',
           hand='https://v3b.fal.media/files/b/0ab1b313/Hz7ocftgS1GMZORpWUSqf_LchmSijm.png',
           p1='https://v3b.fal.media/files/b/0ab22b35/NdtL0J_pIcd_485iY1wxz_5YvJAL66.png',
           p2='https://v3b.fal.media/files/b/0ab22b35/K4obJIv83Qo8GLvNNrReQ_Ecfy5gRw.png',
           p3='https://v3b.fal.media/files/b/0ab22b35/4b9TOwgBtRBaFox4nRsCu_0s1JgIAk.png',
           p4='https://v3b.fal.media/files/b/0ab22b35/eKrAvzQa2lY6YrR8ispw-_MdQORB7P.png',
           p5='https://v3b.fal.media/files/b/0ab22b36/L3RB5DOot92Z0sV7YohKc_qL4449Bi.png',
           p6='https://v3b.fal.media/files/b/0ab22b36/5IWQkkUGxQrZBtm_aL7-s_wjNgd71K.png',
           p7='https://v3b.fal.media/files/b/0ab22b36/Sf0wmn2HlySsQ2lWCl6fV_0FxThh9Y.png',
           figur1='https://v3b.fal.media/files/b/0ab22b9b/CjRAGHcJbfUsb_dlaLFji_Jcbsktcy.png')
# Stufe 1: Spiel-Anker. (motiv, vorlagen, breite, höhe)
ANKER = {
 'figur_vorn': ("Ändere an diesem Spielblatt NUR die linke Ansicht (von vorn): Kopf und Gesicht schauen exakt frontal gerade nach vorn in die Betrachterrichtung, beide Augen und Ohren symmetrisch sichtbar, Nase genau mittig. "
                "Alles andere bleibt Strich für Strich gleich: dieselbe Person, Kleidung, Haltung, Größe, Lage der drei Ansichten, Seiten- und Rückansicht unverändert.", ['figur1', 'p1'], 1536, 1024),
 'figur': ("Spielblatt für EINE Figur aus dem angehängten Charakter-Sheet: der Kleinkriminelle im blauen Trainingsanzug (ganz links), dieselbe Person, dasselbe Gesicht, dieselbe Kleidung. "
           "Drei Ganzkörperansichten nebeneinander in einer Reihe, gerade auf Augenhöhe, ohne Perspektive: links von vorn, Mitte streng von der Seite nach rechts, rechts von hinten. "
           "Entspannter Stand, beide Hände in jeder Ansicht sichtbar (nicht in den Taschen), gleiche Höhe, Füße auf einer Linie, viel freies Papier zwischen den Figuren, "
           "nichts überlappt, kein Bodenschatten, keine Bodenlinie, keine Beschriftung.", ['p1', 'typen', 'hand'], 1536, 1024),
 'altbau_fassade': ("Gerade Frontansicht (Aufriss, ohne Perspektive, ohne Fluchtpunkt) einer heruntergekommenen Gründerzeit-Altbaufassade einer deutschen Großstadt der 90er: vier Geschosse, "
                    "fünf Fensterachsen, Erdgeschoss mit kleinem Laden (Schaufenster, Markise, Tür mit Schild „Getränke“) und Hauseingang, Stuck abgeplatzt, Putzschäden, Graffiti und Plakatreste "
                    "unten, Satellitenschüssel, Fallrohr. Die Fassade füllt das Bild von Rand zu Rand, Dachkante oben angeschnitten, kein Himmel, keine Straße, keine Personen.", ['p4', 'p3', 'welt'], 1024, 1536),
 'altbau_dach': ("NUR die Dachfläche eines Gründerzeit-Altbaus, exakt senkrecht von oben gesehen wie auf einem Lageplan (Draufsicht, Kamera genau über dem Haus, keine Schräge, keine Perspektive): "
                 "rechteckiges rotes Ziegel-Satteldach, First waagerecht durch die Mitte, zwei Schornsteine, eine Dachluke, Moos, Flickstellen. KEINE Hauswand, KEINE Fenster, KEINE Fassade, "
                 "keine Dachrinne von der Seite – die Wände werden einzeln gezeichnet. Die Dachfläche füllt das Bild genau bis zum Rand, die Ränder sind die Traufkanten, nichts ragt über den Rand.", ['p7', 'welt', 'p4'], 1536, 1024),
 'platte_fassade': ("Gerade Frontansicht (Aufriss, ohne Perspektive) eines ostdeutschen Plattenbaus der 90er: sechs Geschosse, acht Achsen, Betonplatten mit sichtbaren Fugen, Loggien mit Wäsche "
                    "und Satellitenschüsseln, Hauseingang mit Vordach und Klingelschild, Graffiti unten, verblasstes Wandbild an der Seite, Wasserflecken. Füllt das Bild von Rand zu Rand, "
                    "kein Himmel, keine Straße, keine Personen.", ['p2', 'p7', 'welt'], 1536, 1024),
 'platte_dach': ("Derselbe Plattenbau genau senkrecht von oben (Draufsicht): langes flaches Dach mit Teerpappe und Kies, Dachausstiege, Lüftungsaufbauten, Antennen, Pfützen, "
                 "Aufkantung am Rand. Füllt das Bild, Ränder gerade, keine Straße, kein Schatten nach außen.", ['p7', 'p2', 'welt'], 1536, 1024),
 'boden': ("Blatt mit vier quadratischen, nahtlos kachelbaren Bodentexturen in einem 2×2-Raster, jede genau senkrecht von oben: oben links rissiger Asphalt mit Flicken, oben rechts "
           "graue Gehwegplatten mit Kaugummiflecken und Kippen, unten links Kopfsteinpflaster, unten rechts Hofbeton mit Kies und Unkraut. Gleichmäßiges Licht, keine Objekte, keine Schatten, "
           "schmale Papierstreifen zwischen den Feldern.", ['p7', 'welt', 'p2'], 1024, 1024),
 'auto': ("Design-Blatt eines ERFUNDENEN, gebrauchten kantigen deutschen Kleinwagens der 80er (kein echtes Modell, kein Markenemblem, Kühlergrill ohne Logo, Kennzeichen leer), "
          "Lack verblasstes Rot, Rost, Dellen, eine graue Ersatztür. Vier Ansichten im 2×2-Raster, gerade ohne Perspektive: oben links Seite nach rechts fahrend, oben rechts von oben, "
          "unten links von vorn, unten rechts von hinten. Gleicher Maßstab, viel freies Papier, kein Bodenschatten.", ['p5', 'p7', 'welt'], 1536, 1024),
 'anzeige': ("Blatt mit einzelnen, sauber getrennten Spielanzeige-Elementen im selben Zeichenstil, frei auf cremefarbenem Papier: ein Bündel D-Mark-Scheine (erfunden, ohne Person), "
             "fünf Blaulichter als Fahndungsstufe, ein Herz und eine Lederjacke als Symbole für Leben und Schutz, ein leerer gezeichneter Balken, ein Klapphandy der 90er, "
             "ein Kassettenrekorder, eine Pfandflasche, ein Notizzettel mit Klebeband. Jedes Element allein, groß, klar umrissen, nichts überlappt, keine Schrift.", ['p4', 'hand', 'p1'], 1536, 1024),
}


def anker(name):
    m, refs, w, h = ANKER[name]
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE, AD_MARKEN_DE, AD_NEIN_DE]), image_urls=[REF[r] for r in refs], image_size=dict(width=w, height=h))


if __name__ == '__main__' and sys.argv[1:2] == ['anker']:
    print(json.dumps({k: anker(k) for k in (sys.argv[2:] or ANKER)}, ensure_ascii=False))


# Stufe 6, Charaktereditor: Grundkörper (Entscheidungen 12.11., 13:55, 13:59, 14:05)
# Ohne Accessoires, in Feinripp-Unterwäsche, barfuß; gleiche Pose und Ansichten für alle (Gerüst für Bewegungen).
GRUND_BLATT = ("Spielblatt eines GRUNDKÖRPERS für einen Charaktereditor, im Format und Zeichenstil des angehängten Spielblatts (Bild 1): drei Ganzkörperansichten derselben Person "
               "nebeneinander in einer Reihe, gerade auf Augenhöhe, ohne Perspektive: links von vorn, Mitte streng im Profil nach rechts, rechts von hinten. "
               "In der Vorderansicht schaut das Gesicht exakt frontal gerade nach vorn, beide Augen und Ohren symmetrisch, Nase mittig. Neutraler Gesichtsausdruck, Mund geschlossen. "
               "Neutrale Grundhaltung für alle Ansichten gleich: gerade stehend, Füße hüftbreit auf einer Linie, Arme locker hängend und leicht vom Körper abgespreizt, Hände offen, alle Finger sichtbar, "
               "nichts verdeckt den Körper. Gleiche Größe in allen drei Ansichten, viel freies Papier dazwischen, kein Bodenschatten, keine Bodenlinie, keine Beschriftung.")
GRUND_KLEIDUNG = ("Bekleidet NUR mit schlichter weißer bzw. leicht vergilbter Feinripp-Unterwäsche der 90er (Unterhemd mit Trägern und Feinripp-Schlüpfer), barfuß. "
                  "Alltäglich, nicht sexualisiert. KEINE Accessoires: keine Zigarette, keine Tasche, kein Schmuck, keine Kette, keine Uhr, keine Brille, keine Kappe, keine Tattoos, keine Schuhe, keine Socken. "
                  "Schlichte Frisur ohne Haarschmuck.")
GRUND_WER = {
 'mann': "Ein ostdeutscher Mann Mitte dreißig, normaler Körperbau (weder dünn noch dick), durchschnittlich groß, leicht übertriebene Gesichtszüge wie auf den Referenzbildern (markante Nase, Ohren, Kiefer), kurze dunkelblonde Haare, leichte Körperbehaarung.",
 'frau': "Eine ostdeutsche Frau Mitte dreißig, normaler Körperbau (weder dünn noch dick), durchschnittlich groß, leicht übertriebene Gesichtszüge wie auf den Referenzbildern (kantige Wangenknochen, Kiefer), aber eine normal große, gerade Nase, schulterlange straßenköterblonde Haare, schlicht zurückgebunden. Unterhemd und schlichter Baumwollslip in Feinripp.",
}
GRUND_ZUSTAND = {
 'gepflegt': "Zustand: gepflegt – saubere Haut, gewaschene Haare, saubere Wäsche, gesunde Gesichtsfarbe.",
 'eklig': ("Ändere an diesem Spielblatt NUR den Zustand der Person, alles andere bleibt gleich (dieselbe Person, dasselbe Gesicht, dieselbe Pose, Größe und Lage der drei Ansichten): "
           "Zustand eklig und heruntergekommen – fettige strähnige Haare, fahle fleckige Haut mit Pickeln, Rötungen und Bartstoppeln bzw. Flaum, Augenringe, gelbe schiefe Zähne angedeutet, "
           "schmutzige Fingernägel und Füße, Schweißflecken und gelbe Flecken auf der vergilbten, ausgeleierten Feinripp-Wäsche, ein kleines Loch im Unterhemd. Grotesk-realistisch, nicht verletzt, nicht blutig."),
}

GRUND_NASE = ("Ändere an diesem Spielblatt NUR die Nase der Frau in allen drei Ansichten: eine normal große, gerade, unauffällige Nase, im Profil nur leicht vorstehend, nicht lang, nicht spitz, keine Knolle. "
              "Alles andere bleibt Strich für Strich gleich: dasselbe Gesicht sonst, Haare, Körper, Unterwäsche, Pose, Größe und Lage der drei Ansichten.")
# Körperbauten (Entscheidung 14:05): Bearbeitung des Grundblatts desselben Geschlechts, damit Kopf, Pose, Größe und Lage gleich bleiben
GRUND_BAU = {
 'duenn': "dünn und schmal: knochige Schultern, dünne Arme und Beine, sichtbare Rippen und Schlüsselbeine, schmale Hüfte",
 'normal': "normal: durchschnittlicher Körper, etwas weich, leichter Bauchansatz, weder dünn noch muskulös, keine sichtbaren Rippen",
 'kraeftig': "kräftig und breit: breite Schultern, stämmiger Nacken, dicke Arme und Oberschenkel, kompakter massiger Körper, nicht dick, kein Bodybuilder",
 'dick': "dick: rundlicher Körper rundum, schwerer Bauch, dicke Oberarme und Oberschenkel, Doppelkinn, Fettfalten an der Seite, die Wäsche spannt",
 'sehnig': "sehnig und drahtig: schlank, wenig Fett, sichtbare Sehnen, Adern und Muskelstränge an Armen und Beinen, zäh",
 'bierbauch': ("Bierbauch: Arme und Beine eher dünn, dazu ein WEICHER, SCHLAFFER Hängebauch aus Fett (KEIN runder, praller, fester Kugelbauch, NICHT schwanger aussehend): "
               "der Bauch sackt nach unten und hängt als schwabbelige Fettschürze über den Bund des Schlüpfers, Speckrollen und Hüftgold an den Seiten, Fettfalte über dem Bauchnabel, "
               "auch im Rücken Speckrollen über dem Bund, leicht schwammiger Hals, hängende Schultern; das Unterhemd ist ausgeleiert und rutscht über dem Bauch hoch"),
}

def bau(art):
    return ("Ändere an diesem Spielblatt NUR den Körperbau der Person zu: " + GRUND_BAU[art] + ". "
            "Kopf, Gesicht, Frisur, Unterwäsche (Feinripp), Zustand, Pose, Körpergröße, Fußlinie und Lage der drei Ansichten bleiben exakt gleich; die drei Ansichten zeigen denselben Körperbau. "
            "Weiterhin keine Accessoires, barfuß.\n\n" + AD_TECHNIK_DE + "\n\n" + AD_MARKEN_DE)

def grund(wer, zustand='gepflegt', vorlage=None):
    """Bauauftrag Grundkörper. gepflegt = neu erzeugen; andere Zustände = Bearbeitung des gepflegten Blatts (vorlage = dessen fal-Link)."""
    if zustand == 'gepflegt':
        teile = [GRUND_BLATT, GRUND_WER[wer], GRUND_KLEIDUNG, GRUND_ZUSTAND['gepflegt'], AD_TECHNIK_DE, AD_MARKEN_DE, AD_NEIN_DE]
        refs = [REF['blatt'], REF['p1'], REF['hand']]
    else:
        teile = [GRUND_ZUSTAND[zustand], "Weiterhin keine Accessoires, nur die Feinripp-Unterwäsche, barfuß.", AD_TECHNIK_DE, AD_MARKEN_DE]
        refs = [vorlage]
    return dict(prompt='\n\n'.join(teile), image_urls=refs, image_size=dict(width=1536, height=1024), quality='high')


if __name__ == '__main__' and sys.argv[1:2] == ['grund']:
    a = sys.argv[2:]
    if a[0] == 'bau':
        print(json.dumps(dict(prompt=bau(a[1]), image_urls=[a[2]], image_size=dict(width=1536, height=1024), quality='high'), ensure_ascii=False))
    elif a[0] == 'nase':
        print(json.dumps(dict(prompt=GRUND_NASE + '\n\n' + AD_TECHNIK_DE, image_urls=[a[1]], image_size=dict(width=1536, height=1024), quality='high'), ensure_ascii=False))
    else:
        print(json.dumps(grund(a[0], a[1] if len(a) > 1 else 'gepflegt', a[2] if len(a) > 2 else None), ensure_ascii=False))


# Charaktereditor, erste Stufe (Entscheidung 12.11., 14:25): drei Presets aus dem Charaktersheet, Teile als Bearbeitung des Grundblatts
GRUND_URL = dict(mann_duenn='https://v3b.fal.media/files/b/0ab22c53/PyCmKlmVjjnDMgh6vd3xk_ZKrB4cGc.png',
                 mann_normal='https://v3b.fal.media/files/b/0ab22c53/c5bWgZi4uOtMfNMu0Ig3R_TFMmyBFX.png',
                 frau_dick='https://v3b.fal.media/files/b/0ab22c54/Z6GN5L201WmOnikd1RcE3_aP4XPSJM.png')
PRESET = {
 'kettenraucher': dict(grund='mann_duenn', sheet='dem hageren Kettenraucher im Unterhemd (Bild 2 oben links und unten links)',
   kopf="hageres, eingefallenes Gesicht eines Mannes um die fünfzig, schwere Tränensäcke und halb geschlossene müde Augen, große fleischige rötliche Nase, eingefallene Wangen, graue Bartstoppeln, wirres dünnes dunkles Haar mit Geheimratsecken, große abstehende Ohren",
   kleidung="ein schmuddeliges, ausgeleiertes weißes Unterhemd mit Flecken (über dem Feinripp), eine weite graue, verwaschene Jogginghose mit ausgebeulten Knien, graue Plastik-Schlappen mit Socken",
   zubehoer="eine brennende Zigarette im Mundwinkel mit dünnem Rauchfaden"),
 'dicke_frau': dict(grund='frau_dick', sheet='der dicken Frau mit blondem Dutt (Bild 2 oben, zweite von links, und unten, zweite von links)',
   kopf="rundes, schweres Gesicht einer Frau um die fünfzig, Doppelkinn, schwere geschminkte Lider mit blauem Lidschatten, kleine Augen, breite Nase, volle aufgeworfene Lippen, wasserstoffblonde Haare zu einem unordentlichen Dutt hochgesteckt, Strähnen hängen herunter",
   kleidung="ein enges weißes Träger-Top mit Flecken, ein kurzer Minirock mit Leopardenmuster, rosa Badelatschen",
   zubehoer="große goldene Creolen-Ohrringe und eine kleine rosa Lackhandtasche, die an der rechten Hand herunterhängt"),
 'goldkette': dict(grund='mann_normal', sheet='dem Mann mit Goldkette und Basecap (Bild 2 oben Mitte und unten, zweiter von rechts)',
   kopf="Gesicht eines schwarzen Mannes um die dreißig mit dunkelbrauner Haut, breite Nase, volle Lippen, schwere Lider, mürrischer Blick, kurze Haare, Kinnbart; dazu eine schwarze Basecap rückwärts aufgesetzt; Hals ebenfalls dunkelbraun",
   kleidung="ein weites schwarzes T-Shirt, weite ausgewaschene Jeansshorts bis unter die Knie, weiße Tennissocken und klobige weiße Turnschuhe",
   zubehoer="eine dicke Goldkette (Panzerkette) um den Hals und ein kleiner goldener Ohrring"),
}
TEIL_TEXT = {
 'kopf': ("Ändere an diesem Spielblatt NUR den Kopf (Gesicht, Haare, Ohren, Hals oberhalb des Unterhemds) in allen drei Ansichten: {kopf}. Kopf und Gesicht wie bei {sheet}: realistisch-grotesk im Sinn einer Karikatur, übertriebene Gesichtszüge wie dort. "
          "In der Vorderansicht schaut das Gesicht exakt frontal. Kopfgröße, Halsansatz und Lage bleiben gleich. Alles andere bleibt Strich für Strich gleich: Körper, Haut des Körpers, Feinripp-Unterwäsche, Hände, Füße, Pose, Größe und Lage der drei Ansichten."),
 'kleidung': ("Ziehe der Person in allen drei Ansichten NUR diese Kleidung an: {kleidung}. Die Kleidung sitzt passend auf genau diesem Körper. "
              "Alles andere bleibt Strich für Strich gleich: Kopf, Gesicht, Haare, Hände, Pose, Größe und Lage der drei Ansichten. Keine Accessoires, keine weiteren Kleidungsstücke."),
 'zubehoer': ("Füge in allen drei Ansichten NUR diese Accessoires hinzu: {zubehoer}. Sie sitzen an der richtigen Stelle am Körper. "
              "Alles andere bleibt Strich für Strich gleich: Kopf, Gesicht, Haare, Körper, Unterwäsche, Hände, Füße, Pose, Größe und Lage der drei Ansichten. Keine Kleidung hinzufügen."),
}

def teil(preset, art):
    P = PRESET[preset]
    m = TEIL_TEXT[art].format(**P)
    refs = [GRUND_URL[P['grund']]] + ([REF['typen']] if art == 'kopf' else [])
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE, AD_MARKEN_DE]), image_urls=refs, image_size=dict(width=1536, height=1024), quality='high')


if __name__ == '__main__' and sys.argv[1:2] == ['teil']:
    print(json.dumps({'%s_%s' % (p, a): teil(p, a) for p in PRESET for a in TEIL_TEXT}, ensure_ascii=False))


# Probe-Straße (Bildplan Stufe 2 / Gesamtplan Phase 2, Auftrag 12.11., 14:47): Zusatzbilder für den Ausschnitt am Kesselhaus
PROBE = {
 'kesselhaus': ("Blatt mit ZWEI geraden Ansichten (Aufriss, ohne Perspektive, ohne Fluchtpunkt) desselben alten Kesselhauses einer stillgelegten Fabrik in Ostdeutschland, 90er, abgewohnt, nebeneinander auf cremefarbenem Papier, mit Abstand: "
                "LINKS die lange Schauseite (30 m breit, 13 m hoch): Hallenbau mit weißem, fleckigem Rauputz, fünf hohe Sprossenfenster zwischen ockerfarbenen Pfeilern, umlaufendes Gesims, grüne Dachkante, links ein Torbogen mit zweiflügeligem Holztor, Graffiti am Sockel, Efeu, Wasserflecken, ein leeres Schriftband ohne Text. "
                "RECHTS die kurze Giebelseite (20 m breit, 13 m hoch): flacher Giebel mit Rundfenster, zwei hohe Sprossenfenster, eine Stahltür, verzinkte Außentreppe, Fallrohr. "
                "Jede Ansicht ist ein exaktes Rechteck, unten die Bodenkante, kein Himmel, keine Umgebung, keine Personen, kein Schornstein.", ['p4', 'p3', 'welt'], 1536, 1024),
 'altbau_fassade_2': ("Gerade Frontansicht (Aufriss, ohne Perspektive, ohne Fluchtpunkt) einer zweiten, anderen heruntergekommenen Gründerzeit-Altbaufassade einer ostdeutschen Stadt der 90er: vier Geschosse, fünf Fensterachsen, "
                      "ockergelber, rußiger Putz mit Backstein, der durchkommt, Erdgeschoss mit einer Eckkneipe (Fenster mit Gardinen, Tür, leeres Schild) und Hauseingang mit alter Holztür, ein zugemauertes Fenster, Balkon mit Blumenkasten, Einschusslöcher von früher, Plakatreste. "
                      "Die Fassade füllt das Bild von Rand zu Rand, Dachkante oben angeschnitten, kein Himmel, keine Straße, keine Personen.", ['p4', 'p3', 'welt'], 1024, 1536),
 'altbau_hof': ("Gerade Ansicht (Aufriss, ohne Perspektive, ohne Fluchtpunkt) der HOFSEITE eines heruntergekommenen Gründerzeit-Altbaus der 90er: vier Geschosse, fünf Fensterachsen, schmuckloser grauer Putz, großflächig abgeplatzt bis auf den Backstein, "
                "einfache Fenster ohne Stuck, Wäscheleinen, Fallrohre, eine Kellertür, Mülltonnen-Schmutzrand am Sockel, kein Laden. Füllt das Bild von Rand zu Rand, kein Himmel, kein Boden, keine Personen.", ['p4', 'p3', 'welt'], 1024, 1536),
 'nebenbauten': ("Blatt mit vier quadratischen Wand-Texturen in einem 2×2-Raster, jede gerade von vorn, ohne Perspektive, füllt ihr Feld bis zum Rand: oben links die Front eines kleinen Kiosks (Bude) mit Verkaufsklappe, Markise und Getränkekisten; "
                 "oben rechts eine Schuppenwand aus verwitterten Holzbrettern mit einer Brettertür; unten links eine rohe Betonwand eines alten Hochbunkers mit Schalungsspuren, Rostfahnen und Graffiti am Sockel; "
                 "unten rechts eine alte, bröckelnde rote Backsteinmauer mit Moos und Efeu. Schmale Papierstreifen zwischen den Feldern, keine Personen.", ['p4', 'p3', 'welt'], 1024, 1024),
 'boden_2': ("Blatt mit vier quadratischen, nahtlos kachelbaren Bodentexturen in einem 2×2-Raster, jede genau senkrecht von oben: oben links verwilderte Wiese mit Löwenzahn und kahlen Stellen, oben rechts festgefahrener Sand- und Schotterweg mit Reifenspuren, "
             "unten links Brachland mit Schutt, Scherben und Unkraut, unten rechts grauer Gleisschotter. Gleichmäßiges Licht, keine Objekte, keine Schatten, schmale Papierstreifen zwischen den Feldern.", ['p7', 'welt', 'p2'], 1024, 1024),
 'baeume': ("Blatt mit vier einzelnen Pflanzen nebeneinander, gerade von der Seite, frei auf cremefarbenem Papier, viel Abstand, nichts überlappt, kein Boden, kein Schatten: eine alte große Linde mit dichter Krone, eine schlanke Birke, eine struppige Pappel, "
            "ganz rechts ein niedriger Holunderbusch. Alle stehen mit dem Stammfuß auf derselben Linie.", ['p3', 'welt', 'p4'], 1536, 1024),
 'raucher_oben': ("Dieselbe Person wie auf den angehängten Spielblättern (hagerer Mann mit großer Nase, schütteres wirres Haar, schmuddeliges weißes Unterhemd, graue Jogginghose, graue Schlappen, Zigarette im Mund), "
                  "aber EXAKT senkrecht von oben gesehen (Vogelperspektive, Kamera genau über dem Kopf): man sieht Scheitel und Haare, die Nasenspitze und die Zigarette ragen nach oben im Bild, Schultern, Arme leicht abgespreizt, Fußspitzen. "
                  "Blickrichtung der Person: im Bild nach oben. Eine einzige Figur, mittig, frei auf cremefarbenem Papier, kein Schatten, kein Boden.", ['roh_kopf', 'roh_kleid', 'p7'], 1024, 1024),
}
REF.update(roh_kopf='https://v3b.fal.media/files/b/0ab22cb4/kfdTJDHQ_InPoQ646j2ZZ_x1hdf1FG.png', roh_kleid='https://v3b.fal.media/files/b/0ab22cb4/qH8A9fv-Zk1nvwpgJ6N1R_IfmMRfBo.png')

# Probe-Straße, Zusatz 14:55 („passende Stadtvisuals für die Oberflächen, Straßen … für ein immersives Gefühl“)
PROBE.update({
 'strassendetails': ("Blatt mit zwölf einzelnen Dingen, die auf einer Straße liegen, jedes EXAKT senkrecht von oben gesehen, frei auf cremefarbenem Papier, in einem 4×3-Raster mit viel Abstand, nichts überlappt, kein Schatten: "
                     "ein runder gusseiserner Kanaldeckel, ein eckiger Gully-Rost, ein dunkler Ölfleck, eine Pfütze mit Regenbogenschlieren, ein dunkler Teerflicken, ein Haufen nasses Herbstlaub, "
                     "eine zerknüllte Zeitung, ein aufgeplatzter blauer Müllsack, plattgetretene Getränkedosen und Kippen, ein Hundehaufen, ein Büschel Unkraut aus einer Fuge, Glasscherben einer braunen Flasche.", ['p7', 'welt', 'p2'], 1536, 1024),
 'markierungen': ("Blatt mit abgenutzten weißen Fahrbahnmarkierungen, EXAKT senkrecht von oben, mit Kreide- und Buntstiftstrich gezeichnet, rissig und abgefahren, auf einem vollständig einfarbig SCHWARZEN Hintergrund (kein Papier, kein Asphaltmuster), "
                  "sauber getrennt in einem 3×2-Raster: ein kurzer waagerechter Strich einer gestrichelten Mittellinie, eine lange durchgezogene waagerechte Linie, drei Balken eines Zebrastreifens, ein Geradeaus-Pfeil, eine breite Haltelinie, die Ecke einer Parkbucht-Markierung. Nur Weiß und Grau auf Schwarz.", ['p7', 'welt'], 1536, 1024),
 'stadtmoebel': ("Blatt mit acht einzelnen Stadtmöbeln einer ostdeutschen Stadt der 90er, gerade von der Seite, nebeneinander frei auf cremefarbenem Papier, viel Abstand, nichts überlappt, kein Boden, kein Schatten, alle stehen auf derselben Linie: "
                 "eine hohe Peitschen-Straßenlaterne aus Beton, eine gelbe Telefonzelle, eine Litfaßsäule mit Plakatresten, ein grauer Stromkasten mit Graffiti und Aufklebern, eine Parkbank aus Holz und Beton, ein orangefarbener Mülleimer am Pfahl, ein Verkehrsschild Vorfahrt achten mit Aufklebern, ein rot-weißer Poller.", ['p4', 'p3', 'welt'], 1536, 1024),
 'kleinkram': ("Blatt mit acht einzelnen Dingen vom Straßenrand einer ostdeutschen Stadt der 90er, gerade von der Seite, nebeneinander frei auf cremefarbenem Papier, viel Abstand, nichts überlappt, kein Boden, kein Schatten, alle stehen auf derselben Linie: "
               "ein durchgesessenes Sperrmüll-Sofa, ein Stapel Müllsäcke mit Kartons, ein Einkaufswagen, ein an nichts gelehntes altes Herrenfahrrad, ein Stück Bauzaun mit Betonfuß, eine große graue Mülltonne, ein Stapel Getränkekisten, ein Altglas-Container.", ['p4', 'p3', 'welt'], 1536, 1024),
})


def probe(name):
    m, refs, w, h = PROBE[name]
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE, AD_MARKEN_DE, AD_NEIN_DE]), image_urls=[REF[r] for r in refs], image_size=dict(width=w, height=h), quality='high')


if __name__ == '__main__' and sys.argv[1:2] == ['probe']:
    print(json.dumps([dict(index=i, endpoint_id='openai/gpt-image-2.6/flare/edit', input=probe(k)) for i, k in enumerate(sys.argv[2:] or PROBE)], ensure_ascii=False))


# Gehbewegung Kettenraucher, Weg B (Einzelbilder), Auftrag 12.11., 15:31: je Ansicht ein Blatt mit vier Schrittphasen
GEH_ANSICHT = dict(seite='streng im Profil von der Seite, die Person geht nach RECHTS', vorn='genau von vorn, die Person kommt auf den Betrachter zu, Gesicht exakt frontal', hinten='genau von hinten, die Person geht vom Betrachter weg')
def gehen(ansicht):
    m = ("Blatt mit VIER Gehphasen derselben Person nebeneinander in einer Reihe, " + GEH_ANSICHT[ansicht] + ", gerade auf Augenhöhe, ohne Perspektive. Alle vier Figuren gleich groß, der Standfuß steht bei allen auf derselben Linie, "
         "viel freies Papier dazwischen, nichts überlappt, kein Schatten, keine Bodenlinie, keine Beschriftung. "
         "Die Person: Kopf und Gesicht genau wie in Bild 1 (hagerer Mann um die fünfzig, große fleischige Nase, Tränensäcke, schütteres wirres Haar, abstehende Ohren), Kleidung genau wie in Bild 2 "
         "(schmuddeliges weißes Unterhemd, weite graue Jogginghose, graue Schlappen mit Socken), eine Zigarette im Mundwinkel. In allen vier Phasen exakt dieselbe Person, dieselbe Kleidung, dieselben Proportionen. "
         "Die Phasen von links nach rechts: 1. der rechte Fuß setzt weit vorn mit der Ferse auf, das linke Bein ist hinten gestreckt; 2. das rechte Bein trägt senkrecht, das linke schwingt angewinkelt durch; "
         "3. der linke Fuß setzt weit vorn auf, das rechte Bein ist hinten gestreckt; 4. das linke Bein trägt senkrecht, das rechte schwingt angewinkelt durch. Die Arme schwingen gegengleich zu den Beinen. "
         "Schlurfender, müder Gang, hängende Schultern.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE, AD_MARKEN_DE]), image_urls=[REF['roh_kopf'], REF['roh_kleid']], image_size=dict(width=1536, height=1024), quality='high')
if __name__ == '__main__' and sys.argv[1:2] == ['gehen']:
    print(json.dumps([dict(index=i, endpoint_id='openai/gpt-image-2.6/flare/edit', input=gehen(k)) for i, k in enumerate(GEH_ANSICHT)], ensure_ascii=False))


# Korrektur Figur von oben (Auftrag 12.11., 15:43: "halb invertiert, Arme und Füße falsche Richtung"): Bild 1 = fehlerhaftes Bild, Bild 2 = richtige Haltung (Goldkette)
def oben_fix(wer):
    m = ("Korrigiere Bild 1. Es zeigt " + wer + " EXAKT senkrecht von oben (Kamera genau über dem Kopf), die Nase zeigt im Bild nach OBEN – das bleibt so. "
         "FEHLER in Bild 1: Füße und Hände zeigen nach unten (nach hinten), als sähe man den Körper von vorn. Richtig ist die Haltung aus Bild 2: "
         "die Person blickt nach oben im Bild, also ragen die FUSSSPITZEN OBEN vor dem Körper hervor (oberhalb der Schultern, links und rechts neben dem Kopf, Zehen zeigen nach oben im Bild), "
         "und die Arme hängen locker seitlich leicht nach VORN, die Hände liegen auf Höhe der Schultern oder etwas darüber, Finger zeigen nach oben im Bild. Unterhalb der Schultern sieht man nur Rücken und Gesäß, KEINE Füße, keine Zehen. "
         "Kopf, Haare, Hautfarbe, Kleidung, Schuhe und Körperbau genau wie in Bild 1, gleiche Größe im Bild, mittig, ganz auf freiem Papier, kein Schatten, keine Beschriftung.")
    return m
OBEN_WER = dict(kettenraucher='den hageren Mann im schmuddeligen Unterhemd mit grauer Jogginghose und grauen Schlappen, Zigarette im Mund', dicke_frau='die dicke Frau mit blondem Dutt, Unterhemd, Leoparden-Leggings und rosa Schlappen')
if __name__ == '__main__' and sys.argv[1:2] == ['obenfix']:
    U = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/strasse/urls.json')))['bilder']
    print(json.dumps([dict(index=i, endpoint_id='openai/gpt-image-2.6/flare/edit', input=dict(prompt='\n\n'.join([oben_fix(OBEN_WER[k]), AD_TECHNIK_DE, AD_MARKEN_DE]), image_urls=[U['oben_' + k], U['oben_goldkette']], image_size=dict(width=1024, height=1024), quality='high')) for i, k in enumerate(OBEN_WER)], ensure_ascii=False))


# Raucher von oben, neuer Weg (Auftrag 12.11., 16:05: "sieht weird und gekrümmt aus, nicht so wie der Goldketten dude"): die Goldketten-Draufsicht ist die Grundlage, nur die Person wird getauscht
def oben_wie_goldkette():
    m = ("Bild 1 zeigt einen Mann EXAKT senkrecht von oben. Behalte Blickwinkel, Haltung, Umriss, Größe und Lage im Bild genau wie in Bild 1: aufrecht stehend, Schultern gerade und waagerecht, "
         "beide Arme locker seitlich am Körper, Hände neben den Hüften, Schuhspitzen ragen oben vor dem Körper hervor, Nase zeigt nach oben im Bild. Nichts gekrümmt, nichts verdreht, streng symmetrisch. "
         "Tausche NUR die Person: statt des Mannes mit Kappe der hagere Mann aus Bild 2 und Bild 3 – schütteres wirres graubraunes Haar mit lichter Stelle am Scheitel (keine Kopfbedeckung), abstehende Ohren, "
         "große fleischige Nasenspitze, eine Zigarette im Mund, die nach oben im Bild zeigt; schmale knochige Schultern, dünne helle Arme, schmuddeliges weißes Feinripp-Unterhemd, graue Jogginghose, graue Schlappen mit Socken. "
         "Er ist deutlich schmaler als der Mann in Bild 1. Ganz auf freiem Papier, kein Schatten, keine Beschriftung.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE, AD_MARKEN_DE]), image_urls=[json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/strasse/urls.json')))['bilder']['oben_goldkette'], REF['roh_kopf'], REF['roh_kleid']], image_size=dict(width=1024, height=1024), quality='high')
if __name__ == '__main__' and sys.argv[1:2] == ['obengold']:
    print(json.dumps([dict(index=0, endpoint_id='openai/gpt-image-2.6/flare/edit', input=oben_wie_goldkette())], ensure_ascii=False))


# Hintergrund-Test (Auftrag 12.11., 16:20): dasselbe Blatt (gehen_seite) mit vier Hintergründen; Gliederpuppe: Raucher von der Seite in Teilen
HG_GLEICH = ("Gib Bild 1 unverändert wieder: exakt dieselben vier Figuren, pixelgenau dieselbe Lage, Größe, Linien, Farben und Schraffuren. Ändere NUR den Hintergrund: ")
HG = dict(
    transparent=HG_GLEICH + "der Papierhintergrund um die Figuren entfällt vollständig (transparent). Innerhalb der Figuren bleibt alles, auch die Papierkörnung, erhalten. Auch die eingeschlossenen Flächen zwischen Armen, Beinen und Körper werden transparent.",
    magenta=HG_GLEICH + "statt Papier eine vollkommen gleichmäßige, flache Fläche in reinem Magenta (#FF00FF), ohne Körnung, ohne Verlauf, ohne Schatten. Auch die eingeschlossenen Flächen zwischen Armen, Beinen und Körper sind Magenta. Harte, saubere Kanten, kein Farbsaum, kein Magenta innerhalb der Figuren.",
    gruen=HG_GLEICH + "statt Papier eine vollkommen gleichmäßige, flache Fläche in reinem Grün (#00FF00), ohne Körnung, ohne Verlauf, ohne Schatten. Auch die eingeschlossenen Flächen zwischen Armen, Beinen und Körper sind Grün. Harte, saubere Kanten, kein Farbsaum, kein Grün innerhalb der Figuren.",
    schwarz=HG_GLEICH + "statt Papier eine vollkommen gleichmäßige, flache Fläche in reinem Schwarz (#000000), ohne Körnung, ohne Verlauf. Auch die eingeschlossenen Flächen zwischen Armen, Beinen und Körper sind Schwarz. Die Figuren bleiben so hell wie in Bild 1.")
def hintergrund(k, url):
    d = dict(prompt=HG[k], image_urls=[url], image_size=dict(width=1536, height=1024), quality='high', output_format='png')
    if k == 'transparent': d['background'] = 'transparent'
    return d
def glieder(url_seite):
    m = ("Bastelbogen für eine Gliederpuppe (Hampelmann): der hagere Mann aus Bild 1, streng im Profil von der Seite, Blick nach RECHTS, zerlegt in SIEBEN einzelne, getrennte Körperteile. "
         "Die Teile liegen nebeneinander in einer Reihe auf dem Papier, jedes senkrecht hängend (so wie es am stehenden Körper nach unten zeigt), mit viel freiem Papier dazwischen, nichts berührt oder überlappt sich. "
         "Alle Teile im selben Maßstab, sodass sie zusammengesetzt genau die Figur aus Bild 1 ergeben. Reihenfolge von links nach rechts: "
         "1. Kopf mit Hals im Profil nach rechts (große fleischige Nase, Tränensäcke, schütteres wirres Haar, abstehendes Ohr, Zigarette im Mundwinkel), der Hals endet unten rund; "
         "2. Rumpf ohne Kopf, ohne Arme, ohne Beine: schmuddeliges weißes Feinripp-Unterhemd, hängende Schultern, kleiner Bauch, unten das Becken in grauer Jogginghose, rund abgeschlossen; "
         "3. Oberarm (nackt, dünn, behaart), oben und unten rund abgeschlossen; 4. Unterarm mit Hand, oben am Ellbogen rund abgeschlossen; "
         "5. Oberschenkel in weiter grauer Jogginghose, oben und unten rund abgeschlossen; 6. Unterschenkel in grauer Jogginghose mit Bündchen, oben am Knie rund abgeschlossen, unten am Knöchel endend; "
         "7. Fuß im Profil nach rechts: graue Socke in grauer Schlappe, oben am Knöchel rund abgeschlossen. "
         "Jedes Teil ist vollständig ausgezeichnet, auch dort, wo es am Körper vom Nachbarteil verdeckt wäre (Gelenk-Enden als runde Laschen). Kein Schatten, keine Beschriftung, keine Nummern, keine Schnittlinien, keine Nieten.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE, AD_MARKEN_DE]), image_urls=[url_seite, REF['roh_kleid']], image_size=dict(width=1536, height=1024), quality='high')
if __name__ == '__main__' and sys.argv[1:2] == ['hgtest']:
    U = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/strasse/urls.json')))['bilder']['gehen_seite']
    print(json.dumps([dict(index=i, endpoint_id='openai/gpt-image-2.6/flare/edit', input=hintergrund(k, U)) for i, k in enumerate(HG)] + [dict(index=4, endpoint_id='openai/gpt-image-2.6/flare/edit', input=glieder(U))], ensure_ascii=False))

# Gliederpuppe, zweiter Weg (12.11., 16:30): nicht Einzelteile zeichnen lassen (v1: Rumpf kam von vorn, Maßstäbe uneinheitlich), sondern die ganze Figur ohne Arm + den Arm daneben, transparent; zerlegt wird im Werkzeug (tools/glieder.py)
def glieder2(url_seite):
    m = ("Zwei getrennte Zeichnungen nebeneinander auf transparentem Hintergrund, im selben Maßstab, mit deutlichem Abstand, nichts berührt sich. "
         "LINKS: der hagere Mann aus Bild 1, streng im Profil von der Seite, Blick nach RECHTS, ganz ruhig und aufrecht stehend, beide Beine gerade und genau hintereinander (man sieht nur ein Bein), Füße nebeneinander flach auf dem Boden – "
         "aber OHNE ARME: beide Arme fehlen vollständig. An der Schulter sieht man nur das geschlossene Armloch des Unterhemds und glatte Haut, kein Stumpf, keine Schnittfläche. Der ganze Rumpf ist frei sichtbar, nichts verdeckt ihn. "
         "Kopf, Gesicht, Zigarette im Mundwinkel, schmuddeliges weißes Feinripp-Unterhemd, weite graue Jogginghose, graue Socken in grauen Schlappen genau wie in Bild 1. Die Figur füllt fast die ganze Bildhöhe. "
         "RECHTS daneben: sein nackter, dünner, behaarter Arm ganz allein, gerade nach unten hängend, von der runden Schulterkugel oben bis zu den Fingerspitzen unten, Hand locker, im selben Maßstab wie die Figur "
         "(der Arm reicht an der Figur von der Schulter bis zur Mitte des Oberschenkels). Keine Schnittfläche, oben einfach rund. Kein Schatten, keine Beschriftung, kein Boden.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[url_seite, REF['roh_kleid']], image_size=dict(width=1024, height=1536), quality='high', background='transparent', output_format='png')
if __name__ == '__main__' and sys.argv[1:2] == ['glieder2']:
    U = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/strasse/urls.json')))['bilder']['gehen_seite']
    print(json.dumps([dict(index=0, endpoint_id='openai/gpt-image-2.6/flare/edit', input=glieder2(U))], ensure_ascii=False))


# Raucher "fertig" (Auftrag 12.11., 16:51): Gliederpuppe von vorn und hinten, Kinn für die Brustkamera, Kippe einzeln. Alles transparent.
RAUCHER_KLEID = "schmuddeliges weißes Feinripp-Unterhemd, weite graue Jogginghose mit Kordel, graue Socken in grauen Schlappen"
def glieder_vh(ansicht, url_seite):
    blick = dict(vorn="genau von VORN, Gesicht exakt frontal zum Betrachter (Kopf und Gesicht wie in Bild 1: große fleischige Nase, Tränensäcke, schütteres wirres Haar, abstehende Ohren, Zigarette im Mundwinkel)",
                 hinten="genau von HINTEN, man sieht Hinterkopf (schütteres wirres Haar, lichte Stelle, abstehende Ohren), Nacken und Rücken; kein Gesicht")[ansicht]
    arm = dict(vorn="von vorn gesehen", hinten="von hinten gesehen")[ansicht]
    m = ("Zwei getrennte Zeichnungen nebeneinander auf transparentem Hintergrund, im selben Maßstab, mit deutlichem Abstand, nichts berührt sich. "
         "LINKS: der hagere Mann aus Bild 3 (dort von der Seite), jetzt " + blick + ", ganz ruhig, aufrecht und symmetrisch stehend, Beine gerade, die Füße etwa hüftbreit auseinander, "
         "sodass zwischen den beiden Beinen vom Schritt bis zum Boden eine deutliche freie Lücke bleibt – aber OHNE ARME: beide Arme fehlen vollständig. An den Schultern sieht man nur die geschlossenen Armlöcher des Unterhemds und glatte Haut, "
         "kein Stumpf, keine Schnittfläche. Kleidung: " + RAUCHER_KLEID + ". Die Figur füllt fast die ganze Bildhöhe. "
         "RECHTS daneben: ein nackter, dünner, behaarter Arm ganz allein, " + arm + ", gerade nach unten hängend, von der runden Schulter oben bis zu den Fingerspitzen unten, Hand locker, im selben Maßstab wie die Figur "
         "(er reicht an der Figur von der Schulter bis zur Mitte des Oberschenkels). Keine Schnittfläche, oben einfach rund. Kein Schatten, keine Beschriftung, kein Boden.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[REF['roh_kopf'], REF['roh_kleid'], url_seite], image_size=dict(width=1024, height=1536), quality='high', background='transparent', output_format='png')
def kinn(url_seite):
    m = ("Bild für eine Brustkamera in einem Spiel: Die Kamera sitzt knapp unter dem Hals des Mannes aus Bild 1 und Bild 2 auf seiner Brust und blickt nach vorn. Am OBEREN Bildrand ragt deshalb sein Gesicht von UNTEN gesehen ins Bild "
         "(extreme Untersicht, Froschperspektive): ganz oben, groß und vom Bildrand angeschnitten, die stoppelige, faltige Unterseite von Kinn und Unterkiefer; darunter im Bild (also weiter vorn) die Unterlippe von unten und die große fleischige "
         "Nasenspitze mit den Nasenlöchern von unten. Der Mund ist leicht geöffnet, OHNE Zigarette. Das Gesicht hängt mittig vom oberen Bildrand herab und füllt nur das obere Drittel des Bildes, alles andere ist transparent und leer. "
         "Kein Hals, keine Schultern, keine Hände, kein Schatten, keine Beschriftung.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[REF['roh_kopf'], url_seite], image_size=dict(width=1536, height=1024), quality='high', background='transparent', output_format='png')
def kippe():
    m = ("Eine einzelne brennende Filterzigarette ohne Aufdruck, exakt waagerecht, gerade von der Seite gesehen, ohne Perspektive: links der orange-braune Korkfilter, dann das lange weiße Papier, ganz rechts die Glut mit einem kurzen Stück grauer Asche. "
         "Die Zigarette reicht fast über die ganze Bildbreite und liegt in der Bildmitte. Kein Rauch, keine Hand, kein Mund, kein Schatten, keine Beschriftung. Transparenter Hintergrund.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[REF['roh_kopf']], image_size=dict(width=1536, height=1024), quality='high', background='transparent', output_format='png')
if __name__ == '__main__' and sys.argv[1:2] == ['raucherfertig']:
    U = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/glieder/urls.json')))['bilder']['raucher_seite']
    print(json.dumps([dict(index=i, endpoint_id='openai/gpt-image-2.6/flare/edit', input=x) for i, x in enumerate([glieder_vh('vorn', U), glieder_vh('hinten', U), kinn(U), kippe()])], ensure_ascii=True))

# Korrektur Rückansicht (Meldung 12.11., 17:00: "Oberkörper von hinten aber Hose an der Hüfte von vorne (Schlaufen für den Hosenbund) und die Arme haben keine Ansicht von hinten")
def glieder_hinten_fix(url_hinten):
    m = ("Korrigiere Bild 1, alles andere bleibt pixelgenau gleich (Lage, Größe, Kopf, Unterhemd, Beine, Schlappen, transparenter Hintergrund). ZWEI Fehler: "
         "1. Die Jogginghose ist am Bund von VORN gezeichnet (Kordel mit Schleife). Die Figur steht aber mit dem RÜCKEN zum Betrachter: am Hosenbund hinten gibt es KEINE Kordel, keine Schleife, keine Ösen – nur den glatten, "
         "leicht gerafften Gummibund, darunter die Gesäßnaht in der Mitte und ausgebeulter Stoff über dem Gesäß. "
         "2. Der einzelne Arm rechts ist nicht von hinten gesehen. Zeichne ihn als Arm von HINTEN: man sieht die Rückseite des Oberarms (Trizeps), die knochige Ellbogenspitze deutlich in der Mitte, die Rückseite des Unterarms "
         "und den Handrücken mit Knöcheln, die Finger zeigen nach unten, kein Daumenballen, keine Handfläche. Gleiche Länge, gleiche Lage, oben rund.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[url_hinten], image_size=dict(width=1024, height=1536), quality='high', background='transparent', output_format='png')
if __name__ == '__main__' and sys.argv[1:2] == ['hintenfix']:
    U = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/glieder/urls.json')))['bilder']['raucher_hinten']
    print(json.dumps([dict(index=0, endpoint_id='openai/gpt-image-2.6/flare/edit', input=glieder_hinten_fix(U))], ensure_ascii=True))

# Kippe in Stufen + Asche-Einzelbilder (Auftrag 12.11., 17:04: "mehrere Versionen generieren, von frisch angezündet, dann stufenweise abgebrannter, mit einzelnen gemalten Frames fürs Asche runter fallen ... Wenn man die Kippe komplett mit Code macht stört das die Ästhetik")
def kippe_stufen(url):
    m = ("Blatt mit SECHS Zuständen derselben brennenden Filterzigarette aus Bild 1, untereinander in sechs Zeilen mit viel Abstand, nichts berührt sich. Jede Zigarette exakt waagerecht, gerade von der Seite, Filter links; "
         "alle Filter beginnen an derselben linken Kante und sind gleich groß und gleich dick wie in Bild 1. Von oben nach unten brennt sie ab: "
         "Zeile 1: frisch angezündet, volle Länge wie in Bild 1, kleine frische Glut, noch fast keine Asche. Zeile 2: etwa fünf Sechstel der Länge, an der Glut hängt eine lange, krumme graue Aschesäule. "
         "Zeile 3: zwei Drittel der Länge, wieder mit hängender Aschesäule. Zeile 4: die Hälfte, mit Asche. Zeile 5: ein Drittel, mit Asche, das Papier vorn leicht vergilbt. "
         "Zeile 6: nur noch der Stummel – der Filter mit einem ganz kurzen angesengten Rest Papier und letzter Glut. Kein Rauch, keine Hand, kein Mund, kein Schatten, keine Beschriftung, keine Nummern.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[url], image_size=dict(width=1536, height=1024), quality='high', background='transparent', output_format='png')
def asche_bilder(url):
    m = ("Blatt mit VIER Einzelbildern einer Daumenkino-Animation: Zigarettenasche bricht ab und zerfällt. Vier Bilder nebeneinander in einer Reihe, viel Abstand, nichts berührt sich, KEINE Zigarette im Bild, nur die Asche. Von links nach rechts: "
         "1. ein zusammenhängendes, krummes, hellgraues Aschestück, gerade abgebrochen, an einem Ende noch ein winziger Glutrest; 2. dasselbe Stück, in zwei bis drei Brocken zerbrechend, erste Flocken lösen sich; "
         "3. viele kleine Brocken und Flocken, locker verteilt; 4. nur noch feine verstreute Flocken und Aschestaub. Asche im selben Zeichenstil und in derselben Größe wie die Asche an der Zigarette in Bild 1. "
         "Kein Schatten, keine Beschriftung, keine Nummern.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[url], image_size=dict(width=1536, height=1024), quality='high', background='transparent', output_format='png')
if __name__ == '__main__' and sys.argv[1:2] == ['kippestufen']:
    U = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/ego/urls.json')))['bilder']['kippe']
    print(json.dumps([dict(index=0, endpoint_id='openai/gpt-image-2.6/flare/edit', input=kippe_stufen(U)), dict(index=1, endpoint_id='openai/gpt-image-2.6/flare/edit', input=asche_bilder(U))], ensure_ascii=True))

# Kinn für die Brustkamera, zweiter Anlauf (Meldung 12.11., 17:06: "man sieht das Kinn von hinten bzw. von unten ... nur ein Stück von seinem ekligen Kinn, nicht transparent ... wie soll man von da sein Gesicht von vorne sehen?")
def kinn2(url_kinn1):
    m = ("Ein einzelnes Bildelement für die Ego-Sicht eines Spiels, auf transparentem Hintergrund. Die Kamera sitzt auf der BRUST eines Mannes, knapp unter seinem Hals, und blickt nach VORN, von ihm weg. "
         "Vom oberen Bildrand hängt deshalb nur die UNTERSEITE seines Kinns ins Bild – von HINTEN-UNTEN gesehen, so wie man das eigene Kinn sähe, wenn man an sich hinunter- und dann nach vorn schaut. "
         "Man sieht also KEIN Gesicht: keine Augen, keine Nase, keine Nasenlöcher, keinen Mund, keine Lippen, keine Zähne, keine Ohren, keine Haare vom Kopf. "
         "Zu sehen ist nur eine breite, fleischige, nach unten gewölbte Hautform, oben vom Bildrand angeschnitten: die schlaffe, faltige Haut unter dem Unterkiefer und die runde Kinnspitze, die am weitesten nach vorn (im Bild nach unten) ragt. "
         "Eklig und grotesk im Detail: graue Bartstoppeln, grobe Poren, Pickel, rote Äderchen, ein paar lange einzelne Haare, Schweißglanz, Hautfalten. Die Haut ist vollständig deckend gemalt (nicht durchscheinend). "
         "Hautfarbe, Stoppeln und Zeichenstil wie in Bild 1, aber dieser andere Blickwinkel. KEINE Zigarette. Die Form sitzt mittig am oberen Rand und füllt etwa das obere Drittel der Bildhöhe und die Hälfte der Bildbreite; alles andere ist leer und transparent. "
         "Kein Hals von vorn, keine Schultern, keine Hände, kein Schatten, keine Beschriftung.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[url_kinn1], image_size=dict(width=1536, height=1024), quality='high', background='transparent', output_format='png')
if __name__ == '__main__' and sys.argv[1:2] == ['kinn2']:
    U = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/ego/urls.json')))['bilder']['kinn']
    print(json.dumps([dict(index=0, endpoint_id='openai/gpt-image-2.6/flare/edit', input=kinn2(U))], ensure_ascii=True))

# Eigene Arme mit Schultern je Ansicht (Meldung 12.11., 17:07: "Die Arme mit Schultern brauchen dedicated Drawings von vorne und von hinten, passend zur Körperform des Rauchers")
# Verfahren wie beim Anziehen im Editor: der armlosen Figur werden die Arme angezeichnet, die Arm-Teile sind die Differenz.
def arme_dran(ansicht, url):
    wie = dict(vorn="von vorn gesehen (Innenseite der Ellenbeuge, Handrücken nach außen, Daumen nach vorn)", hinten="von hinten gesehen (Trizeps, knochige Ellbogenspitzen, Handrücken)")[ansicht]
    m = ("Ergänze die Figur links in Bild 1 um ihre BEIDEN ARME, alles andere an der Figur bleibt pixelgenau gleich (Lage, Größe, Kopf, Unterhemd, Hose, Beine, Schlappen). "
         "Beide Arme sind nackt, dünn, sehnig und behaart, passend zu diesem hageren Körper, " + wie + ". Sie setzen mit runden, knochigen Schultern genau an den Armlöchern des Unterhemds an und hängen locker nach unten, "
         "leicht vom Körper abgespreizt (etwa 15 Grad), sodass zwischen jedem Arm und Rumpf bzw. Hüfte ein deutlicher freier Spalt bleibt und die Hände den Körper NICHT berühren. Die Hände hängen entspannt auf Höhe der Oberschenkelmitte. "
         "Linker und rechter Arm sind eigene Zeichnungen (nicht gespiegelt), mit leicht unterschiedlicher Haltung der Finger. "
         "Entferne den einzelnen losen Arm rechts im Bild vollständig. Transparenter Hintergrund, kein Schatten, keine Beschriftung.")
    return dict(prompt='\n\n'.join([m, AD_TECHNIK_DE.replace('cremefarbenes Zeichenpapier, ', ''), AD_MARKEN_DE]), image_urls=[url], image_size=dict(width=1024, height=1536), quality='high', background='transparent', output_format='png')
if __name__ == '__main__' and sys.argv[1:2] == ['armedran']:
    U = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'art/probe/glieder/urls.json')))['bilder']
    print(json.dumps([dict(index=1, endpoint_id='openai/gpt-image-2.6/flare/edit', input=arme_dran('vorn', U['raucher_vorn'])), dict(index=2, endpoint_id='openai/gpt-image-2.6/flare/edit', input=arme_dran('hinten', U['raucher_hinten']))], ensure_ascii=True))
