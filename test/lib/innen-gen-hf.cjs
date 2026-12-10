// Lauf H 25 (HF1b): Erzeuger wie im Spiel mit MH_HF=1 – reicht die Maßtabelle (daten/haustypen.json) und die Ladenarten (wirtschaft.json, wie das Spiel) an erstelle weiter.
// Für Prüfungen, die einen Erzeuger als Datei nehmen: node test/k3-haeuser-innen.cjs --erzeuger test/lib/innen-gen-hf.cjs …  (HF_ERZEUGER=<datei> für einen anderen Stand)
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const G = require(path.resolve(process.env.HF_ERZEUGER || path.join(ROOT, 'src/k3/innen_gen.js'))).InnenGen;
const TAB = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/haustypen.json'), 'utf8')), ART = {}; for (const l of JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft.json'), 'utf8')).laeden) ART[l.id] = l.art;
const InnenGen = Object.assign({}, G, { erstelle: (S, mut) => G.erstelle(Object.assign({}, S, { fassadeTab: TAB, ladenArt: Object.assign({}, ART, S.ladenArt || {}) }), mut) });
module.exports = { InnenGen };
