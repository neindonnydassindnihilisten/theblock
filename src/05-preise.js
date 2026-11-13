/* Wirtschaft: alle Preise, Löhne und Beuten an einer Stelle */
/* Entscheidung des Projektinhabers (09.11., V45): alles kostet so viel wie in echt, in D-Mark der 90er;
   auch die Einnahmen sind ganz echt (das Spiel wird dadurch langsamer, man spart lange).
   Das Kohle-Zeichen bleibt, gerechnet wird in DM mit Pfennig.
   Quellen und Herleitung: Tabelle „THE BLOCK – Wirtschaft“ (claude.ai) und CLAUDE.md Abschnitt 7q.
   Belegt: Taxi Berlin 1993 (3 DM + 1,93 DM/km, nachts 2,10; taz 31.12.1992), BVG West 1993 3,20 DM (ebd.),
   Kalaschnikow aus Armeebeständen 1991 400–1.000 Mark (taz 06.02.1991). Alles andere: Schätzung nach Preisen um 1995. */
const PREIS={
 /* Zeit: eine Spielstunde dauert 25 echte Sekunden (ein Spieltag 10 Minuten), ein Monat = 30 Spieltage */
 stunde:25,monat:720,
 start:50,                          /* Geld in der Tasche beim Start */

 /* Kiosk */
 kippen:5,                          /* Schachtel Zigaretten 1995 um 5 DM */
 dreh:6.5,                          /* Drehtabak 40 g + Blättchen */
 flachmann:4.5,                     /* Korn 0,2 l */
 dosen:17,                          /* zwei Sprühdosen à 8,50 */
 zeitung:1.5,                       /* Tageszeitung */

 /* Hehler: Kram */
 jacke:139,                         /* Bomberjacke */
 verband:12,                        /* Verbandszeug, Pflaster */
 kaution:5000,                      /* Kautionsschein (Kaution in dieser Höhe) */

 /* Waffen vom Schwarzmarkt (Kauf inkl. erster Munition) und Munition nachkaufen */
 waffe:{pistole:1200,revolver:800,mp:3500,flinte:1100,abgesaegt:650,kalasch:1000,sniper:6500,rakete:6000,flamme:8000,blitz:250,
  tinte:25,granate:1200,baseball:35,messer:25,schlagring:20,machete:40},
 muni:{pistole:45,revolver:30,mp:90,flinte:35,abgesaegt:35,kalasch:65,sniper:50,rakete:3000,flamme:120,blitz:20,tinte:25,granate:1200},

 /* Werkstätten und Läden */
 lack:1800,                         /* Umlackieren in der Hinterhofwerkstatt, mit Ausbeulen */
 autobombe:2500,
 /* Werkstatt (V56): Tuning in Stufen, Einbau inklusive; Reparatur je nach Schaden (Platzhalter-Preise, 90er) */
 tuning:{motor:[380,2900,7800],bremsen:[640,1500],reifen:[900,1700],panzer:[1300,3600],nitro:[2400]},
 werkstatt:750,                     /* volle Reparatur eines Totalschadens, anteilig nach Zustand */
 /* Baumarkt (V56): Werkzeug und Kram für Jobs (Platzhalter) */
 baumarkt:{brecheisen:28,bolzenschneider:65,flex:390,vorschlag:45,klebeband:6,seil:19,maske:12,tasche:35},
 aufnehmen:5,                       /* Leerkassette zum Speichern */
 praxis:120,                        /* Behandlung bar ohne Versicherung */
 krankenhaus:300,                   /* Rechnung nach dem Gecrosst-Werden */
 strafe:500,                        /* Geldstrafe je Fahndungsstern beim Einbuchten */

 /* Autohändler (gebraucht bzw. neu, 1995) und Reparatur */
 auto:{moped:1400,klammer:900,kritz:6500,van:14000,taxi:18000,eis:22000,limo:48000,sport:125000,crew:38000},
 reparatur:.15,
 /* Schrottpresse: was der Schrotthändler für ein Auto ohne Papiere zahlt (bei vollem Zustand) */
 schrott:{klammer:100,kritz:400,limo:2500,sport:6000,van:700,taxi:900,bus:1500,truck:2500,moped:80,eis:800,sani:1200,cop:1500,panzer:0,kuli:1500,filz:1200,leucht:1500,crew:2000},

 /* Fahrten: 1 Feld zählt als 10 m Strecke, Straßen sind etwa 1,3-mal länger als die Luftlinie */
 taxi:{grund:3,km:1.93,nachtKm:2.1,feld:.01,umweg:1.3},
 bus:3.2,
 trinkgeld:.1,                      /* üblich rund 10 % */

 /* Immobilien: Kaufpreis bei einfacher Lage (Faktor KLASSE.preis je Schicht), Ertrag pro Monat (Faktor KLASSE.miete) */
 immo:{wohnung:{kauf:180000,monat:800},imbiss:{kauf:150000,monat:2500},waschsalon:{kauf:220000,monat:2200},labor:{kauf:45000,monat:0},villa:{kauf:600000,monat:5500}},

 /* Ware je Stück: Einkauf beim Hehler, üblicher Straßenpreis */
 ware:{schnee:[100,150],mj:[8,15],schoki:[6,10],teile:[15,30],pep:[12,25],pappe:[7,15],h:[90,150],snief:[90,150],kruste:[120,200]},   /* [Hehler, Straße] je Einheit (Gramm, Pille, Trip), grob um 1995 */

 /* Löhne und Einnahmen */
 kurier:{je:12,mehr:2},             /* je Päckchen, jedes weitere 2 DM mehr; schnell bis +50 % */
 gitarre:[.5,2],                    /* Münzen im Gitarrenkoffer */
 pfand:.25,                         /* je Pfandflasche (der Penner zahlt in Pfand) */
 fund:[2,40],                       /* Geld, das auf der Straße liegt */
 kiste:50,                          /* Geld in einer Kiste */
 platte:40,                         /* seltene Platte: Sammlerwert */
 versteck:[300,2500],
 boerse:{civ:[[5,40],[10,60],[20,120],[40,250]],gang:[50,400]},   /* Portemonnaie je Schicht (arm … reich) */
 schutzgeld:[3,5,8,12],             /* je Block und Spielstunde, je Schicht */
 blockKasse:800,                    /* Kasse der Crew, wenn man ihren Block übernimmt */
 crewKasse:25000,                   /* Kriegskasse einer ganz besiegten Crew */
 ueberfall:{kiosk:[300,900],imbiss:[400,1200],waschsalon:[200,700]},
 tresor:[4000,15000],               /* Tresor in einer Lagerhalle, mal Schicht */
 szene:20,                          /* Dankeschön, wenn man jemandem hilft */
 rennen:500,                        /* Einsatz beim Straßenrennen, Sieg zahlt das Doppelte */
 /* Telefon-Aufträge (Grundlohn, steigt mit Stufe und Erfahrung) */
 auftrag:{kurier:500,auto:1500,abrechnung:3000,reinemachen:5000,knallbonbon:5000,laster:4000,fahrdienst:300,rennen:1000,crossing:200,halten:1500},
 /* Heists: Ausrüstung und Beute (mal Schicht des Tatorts) */
 heist:{juwelier:{kosten:800,beute:6000},transporter:{kosten:6000,beute:80000},bank:{kosten:12000,beute:120000}},

 /* Hilfen */
 r(n){return Math.round(n*100)/100},
 von([a,b]){return this.r(a+Math.random()*(b-a))},
 /* Taxameter: Grundpreis + Strecke; nachts der höhere Kilometerpreis */
 fahrt(felder){const T=this.taxi,km=felder*T.feld*T.umweg,nacht=typeof Game!=='undefined'&&(Game.clock<6||Game.clock>=23);return this.r(T.grund+km*(nacht?T.nachtKm:T.km))},
 /* je Spielstunde aus einem Monatsbetrag */
 proStunde(m){return m/this.monat}
};
