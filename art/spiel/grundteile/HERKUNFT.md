# Grundteile (Auftrag 2026-12-07-0040-nacht, Freigabe 00:40, fal „Bis 12 Bilder“)
Modell `openai/gpt-image-2.6/flare/edit`, Qualität hoch, Vorlagen Referenz 4 (`p4_kiosk`) und 6 (`p2_kleinstadt`) über ihre fal-Adressen, Machart der Stilprobe Versuch 2 (Technik-Absatz zuerst). Bildbeschreibungen wörtlich: `quelle/prompts.json`. Je Motiv der erste Versuch (6 von 12 freigegebenen Bildern).

| Motiv | Original (bitte sichern) | Selbstprüfung |
|---|---|---|
| eg_gruender – Erdgeschoss Gründerzeit, 3 Achsen | https://v3b.fal.media/files/b/0ab565b2/ltW4UHR1GWDkPQ21s3Xt9_2TdjsKYW.png | hält sich an die Beschreibung (Sockel mit Kellerfenstern, Hochparterre, Haustür mit Stufen, Gesims); Achsen auf Drittel |
| og_klinker – 2 Obergeschosse Klinker, 4 Achsen | https://v3b.fal.media/files/b/0ab565b2/GFRfi5X0BC_k0UyHfLaJV_AiThwiOP.png | ja; Achsmitten bis 23 px neben den Achteln |
| og_platte – WBS 70, 2 Geschosse, 4 Platten | https://v3b.fal.media/files/b/0ab565b2/wlvPFLTF-Nyq27_ZChqjE_fV63mLZW.png | ja; Fugen genau auf den Vierteln |
| og_einfach – Nachkrieg, 2 Geschosse, 4 Achsen | https://v3b.fal.media/files/b/0ab565b2/8od9y3d8WCPkGfZjbsq3S_9fFzeSu5.png | ja; Fallrohr zwischen Achse 3 und 4 |
| laden_fronten – 4 Läden (Bäcker, Friseur, Gemüse, leer) | https://v3b.fal.media/files/b/0ab565b1/jLoBB1Ut1fbYBpNsWhubH_DrE79xo8.png | **nein, teilweise:** zeigt oben zusätzlich ein Obergeschoss und unten Gehweg (abgeschnitten); Schildbänder leer wie verlangt |
| boden – 4 Bodenfelder von oben | https://v3b.fal.media/files/b/0ab565b2/1IggLfe5RnCCxELgwFw_R_gz44gKp8.png | ja; Felder nicht nahtlos → gespiegelt zu Kacheln |

Hier liegt nur die Bildschirmfassung (1296 × 864 bzw. 864 × 864; die Originale 1536 × 1024 ließen sich aus der Arbeitsumgebung nicht laden). Schnitte: `tools/karte3/grundteile.py` → `grundteile.json`.
Keine Schrift, keine Marken in den Bildern.

## Nachtrag 02:45 – zwei weitere Ladenreihen (Bild 10 und 11 von 12)
| Motiv | Original (bitte sichern) | Selbstprüfung |
|---|---|---|
| laden_fronten2 – Kneipe, Bekleidung, Bankfiliale, Imbiss | https://v3b.fal.media/files/b/0ab56777/Dz9IIbJH3FaCOMNmh-tZ1_q81iyPNY.png | Schildbänder leer; Imbiss hat die Tür links vom Fenster; wieder Obergeschoss und Gehweg mit drauf (abgeschnitten) |
| laden_fronten3 – Fleischerei, Apotheke (ohne Logo), Kaufhalle, Café | https://v3b.fal.media/files/b/0ab56777/1tsF1e9TB53BaYvmx61_Y_t6uuS6f3.png | Schildbänder leer, Markisen; Plakatfelder der Kaufhalle ohne Schrift |
Zuordnung Ladenart → Front in `grundteile.json` („art“); Arten ohne eigenes Bild bekommen eine von drei neutralen Fronten. Bildschirmfassung 1040 × 693.
