/* Abgeschaltete Teile (Strip-down 10.11., Entscheidung des Projektinhabers: Level-Editor, alte Stadt und das
   übervolle Dev-Menü raus – alles andere bleibt drin, damit nichts bricht). Die Module liegen weiter in src/,
   sind nur nicht mehr im Bau. Diese Attrappen fangen die verbliebenen Aufrufe ab.
   Wieder anschalten: Modul in build.mjs eintragen und hier die Attrappe löschen. */
const AUS = () => undefined, AUSF = () => false;

/* Dev-Menü (88-dev): hing an allen Systemen und war beim Entwickeln mehr Pflege als Nutzen.
   Die Schalter bleiben als Felder, damit die Abfragen im Spiel weiter stimmen (alle aus). */
const Dev = {speed: 1, god: false, noCops: false, infAmmo: false, open: AUS, boot: AUS, close: AUS};

/* Level-Editor (90-editor) */
const Editor = {on: false, open: AUS, resume: AUS, frame: AUS, check: () => [], tip: AUS};

/* Mehrspieler (58-net), raus am 10.11. auf Wunsch des Projektinhabers. Das Spiel fragt an vielen Stellen
   „läuft ein Netzspiel?" – die Antwort ist jetzt überall nein, dann geht alles den Einzelspieler-Weg. */
const Net = {
 on: false, host: false, client: false, started: false, name: '', bgT: 0,
 remotes: [], peers: [],
 players: () => [], otherPos: () => [], slotOf: () => -1,
 act: AUS, ev: AUS, mine: AUS, tell: AUS, leave: AUS, spray: AUS, income: AUS, hostStep: AUS,
 startHost: AUS, startJoin: AUS, onPlayerDeath: AUS, onKill: AUS, killRemote: AUS, hurtRemote: AUS};

/* Lose Scheine mit Bündel-Minispiel und Tauschbörse (69-kohle), raus am 10.11. auf Wunsch des
   Projektinhabers („obskure Mechaniken raus"). Beute kommt jetzt direkt als Geld an.
   Kohle.draw/fillText sind der Rückfall ohne gezeichnetes Bündel: einfach den Text schreiben. */
const Kohle = {
 init: AUS,
 draw(g, x, y, s) { return 0 },
 fillText(g, t, x, y) { g.fillText(t, x, y) }};
const Lose = {add(v) { v = Math.round(v); if (v > 0) Game.money += v; return v > 0 ? v : 0 }, ask: AUS, play: AUS, why: () => 'Gibt es nicht mehr.'};
/* Kassetten, Platten und CDs waren eine zweite Währung für die Tauschbörse. Ohne Börse wären sie wertlos,
   darum zahlen sie jetzt direkt Geld aus – kein Zähler, keine Punkte. */
const TT_NAME = {ka: ['Kassette', 'Kassetten'], lp: ['Platte', 'Platten'], cd: ['CD', 'CDs']};
const TT_GELD = {ka: 2, lp: 10, cd: 40};
const TT = {
 add(k, n = 1) { const v = (TT_GELD[k] || 0) * n; if (v > 0) Game.money += v; return v },
 get: () => ({ka: 0, lp: 0, cd: 0}), value: () => 0, txt: () => '',
 pay: AUSF, save: () => ({ka: 0, lp: 0, cd: 0}), load: AUS};

/* Metall-Lacke: die Liste gehört zum Lackierer, nicht zur Tauschbörse, und bleibt deshalb hier stehen. */
const METAL = ['#d4af37', '#c9ced6', '#efe9f2'];
/* Tauschbörse (69-kohle). Ohne sie ist nichts mehr gesperrt: alle Dosenfarben, alle Designer-Farben
   und alle Baukasten-Teile stehen von Anfang an offen. Lacke, Muster und Felgen gibt es nicht mehr
   zur Wahl, der Lackierer würfelt wie früher die Farbe. */
const Tausch = {
 has: () => true, kitOk: () => true,
 cans: () => CANS, kitCols: () => KITCOLS,
 lackAny: AUSF, lackDlg: AUS, dlg: AUS};
