// THE BLOCK – alles ums Fahren, ohne Welt (Fassung 4; Auftrag 2026-11-18-1432, Bauzettel docs/plan/bauzettel-fahren-k3.md Abschnitt 9).
// Aufruf: node test/k3-cockpit.cjs [--gegenprobe]
// Vergleich ist jeweils der echte Code des alten Spiels, aus alt/ gelesen und mit Platzhaltern ausgeführt (alt/ bleibt unverändert):
//   (1) Ego am Steuer: Zeichenprotokoll von cockpit() aus alt/src/72-fp.js gleich – jeder Zeichenbefehl mit Zahlen, 6 s Fahrt mit Schalten, Lenken, Senderwechsel, Umschauen;
//       zwei Bildgrößen, mit und ohne Innenraum-Bild
//   (2) Armaturen am Rand: Zeichenprotokoll von Dash.frame() aus alt/src/80-ui.js gleich; Antippen wählt denselben Gang
//   (3) Ton: Motor (Frequenz, Filter, Lautstärke) und Quietschen wie Game.audio + Snd.setEngine (alt/src/60-game.js, 30-audio.js); Noten der vier Sender gleich
//   (4) Neigen und Rutschen (Reifenspuren) wie stepCar (alt/src/40-world.js)
// --gegenprobe: Lenkung im neuen Code um 1 % verstellt – dann muss (1) anschlagen.
const fs = require('fs'), path = require('path');
const GEGEN = process.argv.includes('--gegenprobe');
const C = require('../src/k3/cockpit.js'), F = require('../src/k3/fahren.js');
const ALT = f => fs.readFileSync(path.join(__dirname, '../alt/src/' + f), 'utf8');
const zeilen = (src, von, bis) => { const L = src.split('\n'), a = L.findIndex(z => z.startsWith(von)), b = L.findIndex((z, i) => i > a && z.startsWith(bis)); if (a < 0 || b < 0) throw new Error('nicht gefunden: ' + von); return L.slice(a, b).join('\n'); };
const { cos, sin, hypot, abs, exp, min, max, sqrt, atan2, round, floor, ceil, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const f = [], z = [];

// Zeichenfläche, die jeden Befehl mitschreibt (Zahlen auf 1/1000 gerundet, Bilder mit Namen)
function protokoll() {
  const P = []; const w = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v && v.name ? '<' + v.name + '>' : typeof v === 'function' ? 'fn' : v;
  const g = new Proxy({}, { get(o, k) { if (k === 'P') return P; if (k === 'measureText') return s => ({ width: String(s).length * 9 }); if (k in o) return o[k]; return (...a) => { P.push(k + '(' + a.map(w).join(',') + ')'); }; },
    set(o, k, v) { P.push(k + '=' + w(v)); return true; } });
  return g;
}
const META = JSON.parse(fs.readFileSync(path.join(__dirname, '../alt/art/fp/out/meta.json'), 'utf8'));
const bild = k => ({ name: k, width: (META[k] || {}).w || 64, height: (META[k] || {}).h || 64 });

// ---------- (1) Ego am Steuer ----------
function alteEgo(mitInnen) {
  const src = ALT('72-fp.js'), teil = zeilen(src, ' lit(g,W,H,fn){', ' /* Lage der Hand') + '\n' + zeilen(src, ' /* Am Steuer:', ' /* Hinten im Taxi');
  const RNG = eval('(' + ALT('00-core.js').match(/function RNG\(seed\)\{[^\n]*/)[0] + ')');
  const hatch = eval('(' + zeilen(ALT('20-art.js'), 'function hatch(', '/* Papierfasern') + ')');
  const FPH_META = META, INK = '#22222a', Snd = { station: -1 }, STATIONS = C.STATIONS, GEARS = C.GEARS, Game = { clock: 0 }, dayPhase = () => ({ n: 0 }), mk = () => ({ getContext: () => protokoll() });
  const FPH = { has: k => !!META[k] && (mitInnen || k !== 'innen'), colors: () => [C.HAUT, C.AERMEL], get: k => bild(k) };
  const o = eval('({' + teil + '})'); return { o, Snd };
}
function egoFahrt(neu, mitInnen, W, H) {
  const A = alteEgo(mitInnen), B = { meta: META, has: k => !!META[k] && (mitInnen || k !== 'innen'), get: k => bild(k), mk: () => ({ getContext: () => protokoll() }) };
  const Fz = { B, SENDER: C.STATIONS.map(s => s.name), sender: -1, nacht: 0 }, d = { top: F.WAGEN.klammer.top };
  const g1 = protokoll(), g2 = protokoll(); let erst = -1;
  for (let i = 0; i < 180; i++) {
    const t = i / 30, dt = 1 / 30, sp = Math.min(8, t * 2), gear = t < 2 ? 1 : t < 4 ? 2 : t < 5 ? 3 : 'R', steer = Math.sin(t * 1.7), look = t > 3.5 && t < 4.5 ? .6 : 0, sender = t < 3 ? 0 : 1;
    const c = { vx: sp * .8, vy: sp * .6, gear, thr: t < 5 ? 1 : 0, steer, d };
    A.Snd.station = sender; A.o.look = look; A.o.halfX = .9; Fz.sender = sender; Fz.look = look; Fz.halfX = .9;
    const n1 = g1.P.length, n2 = g2.P.length;
    A.o.cockpit(g1, W, H, t, dt, c);
    C.Ego.cockpit(Fz, g2, W, H, t, dt, GEGEN ? Object.assign({}, c, { steer: steer * 1.01 }) : c);
    if (erst < 0 && g1.P.slice(n1).join('|') !== g2.P.slice(n2).join('|')) erst = i;
  }
  return { n: g1.P.length, erst, lenkrad: g1.P.filter(s => s.includes('<lenkrad1>')).length, schalt: g1.P.filter(s => s.includes('<schalt>')).length, tippen: g1.P.filter(s => s.includes('<tippen>')).length };
}
for (const [mitInnen, W, H] of [[true, 1280, 720], [true, 800, 1000], [false, 1280, 720]]) {
  const r = egoFahrt(true, mitInnen, W, H);
  z.push(`Ego am Steuer ${W}×${H}${mitInnen ? ' mit Innenraum' : ' nur Armaturenbrett'}: ${r.n} Zeichenbefehle in 6 s, ${r.erst < 0 ? 'alle gleich dem alten cockpit()' : 'erster Unterschied in Bild ' + r.erst} (Schalthand ${r.schalt}×, Lenkrad mit einer Hand ${r.lenkrad}×, Finger am Radio ${r.tippen}×)`);
  if (r.erst >= 0) f.push('Ego');
  if (!GEGEN && !(r.schalt > 0 && r.tippen > 0)) f.push('Ego-Abdeckung');
}
if (GEGEN) { const ok = f.includes('Ego'); console.log(z.join('\n')); console.log(ok ? 'GEGENPROBE: schlägt an' : 'GEGENPROBE: schlägt NICHT an'); process.exit(ok ? 0 : 1); }

// ---------- (2) Armaturen am Rand ----------
{
  const saat = () => { let s = 7; return (a, b) => { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a); }; };
  const teil = zeilen(ALT('80-ui.js'), 'const Dash={', '/* Speichern = Seite');
  const g1 = protokoll(); let lauscher = null, geschaltet = null;
  const cv = { hidden: true, width: 260, height: 470, getContext: () => g1, addEventListener: (n, fn) => { lauscher = fn; }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 260, height: 470 }) };
  const Game = { car: null, seat: 'drive', myTeam: 3, shift: g => { geschaltet = g; } }, UI = { mode: 'play' }, FP = { active: () => false }, Input = { touch: false }, CREW = 3, GANGS = [{}, {}, {}, { color: C.CREW }], $ = () => cv, rnd = saat();
  const Dash = eval(teil.replace(/^const Dash=/, '(') .replace(/;\s*$/, '') + ')');
  const A = new C.Armaturen(saat()), g2 = protokoll(); let erst = -1;
  for (let i = 0; i < 150; i++) { const t = i / 30, c = { gear: t < 1 ? 1 : t < 2 ? 2 : t < 3 ? 3 : t < 4 ? 'R' : 1, steer: Math.sin(t * 2) }; Game.car = c;
    const n1 = g1.P.length, n2 = g2.P.length; Dash.frame(1 / 30); A.frame(g2, 1 / 30, c, C.CREW); if (erst < 0 && g1.P.slice(n1).join('|') !== g2.P.slice(n2).join('|')) erst = i; }
  z.push(`Armaturen am Rand: ${g1.P.length} Zeichenbefehle in 5 s (1 → 2 → 3 → R → 1), ${erst < 0 ? 'alle gleich Dash.frame()' : 'erster Unterschied in Bild ' + erst}; Knüppel zuletzt bei ${Math.round(A.kx)}, ${Math.round(A.ky)} (alt ${Math.round(Dash.kx)}, ${Math.round(Dash.ky)})`);
  if (erst >= 0) f.push('Armaturen');
  let gleich = 0, n = 0;
  for (let x = 0; x <= 260; x += 10) for (let y = 0; y <= 470; y += 10) { geschaltet = null; lauscher({ clientX: x, clientY: y, preventDefault() {}, stopPropagation() {} }); const neu = A.klick(x, y); n++; if (String(geschaltet) === String(neu)) gleich++; }
  z.push(`Antippen der Kulisse: ${gleich} von ${n} Stellen wählen denselben Gang wie im alten Spiel`); if (gleich !== n) f.push('Antippen');
}

// ---------- (3) Ton ----------
{
  const rec = []; const Snd = { setEngine: (...a) => rec.push(['m', ...a]), setScreech: v => rec.push(['q', v]), setSiren() {}, play() {} };
  const teil = zeilen(ALT('60-game.js'), ' audio(dt){', ' tips(dt){');
  const GEARS = C.GEARS, World = { cars: [] }, Net = { client: false }, Fx = { flame() {} }, random = () => 1;
  const G = eval('({' + teil + '})'); G.seat = 'drive'; G.wanted = false; G.copsOut = () => true;
  const neu = []; const T = Object.assign(Object.create(C.Ton), { setEngine(on, rpm, thr, p) { neu.push(['m', on, rpm, thr, p]); }, setScreech(v) { neu.push(['q', v]); } });
  let n = 0, ab = 0;
  for (const gear of [1, 2, 3, 'R']) for (const sp of [0, 1, 3, 5, 8, 10]) for (const thr of [0, 1, -1]) for (const slip of [0, 2, 3, 6]) {
    const c = { vx: sp * .6, vy: sp * .8, gear, thr, slip, z: 0, d: { top: F.WAGEN.klammer.top, mass: F.WAGEN.klammer.mass }, type: 'klammer' }; G.car = c; rec.length = 0; neu.length = 0;
    G.audio(1 / 30); T.fahrt(c); n++;
    for (let i = 0; i < 2; i++) for (let j = 1; j < rec[i].length; j++) ab = max(ab, abs((+rec[i][j]) - (+neu[i][j])));
  }
  const mw = C.Ton.motorWerte(true, .5, 1, 1.09);
  const altTon = (src => eval(src))(ALT('30-audio.js').replace(/^const /gm, 'var ') + ';({ Snd, STATIONS })'), Sa = altTon.Snd;
  const pa = []; Sa.ctx = { currentTime: 0 }; Sa.on = true; Sa.eng1 = { frequency: { setTargetAtTime: v => pa.push(v) } }; Sa.eng2 = { frequency: { setTargetAtTime() {} } }; Sa.engF = { frequency: { setTargetAtTime: v => pa.push(v) } }; Sa.engG = { gain: { setTargetAtTime: v => pa.push(v) } };
  Sa.setEngine(true, .5, 1, 1.09);
  z.push(`Ton am Steuer: ${n} Lagen (Gang × Tempo × Gas × Querschlupf), Drehzahl, Gas, Tonhöhe und Quietschen höchstens ${ab.toExponential(1)} neben Game.audio; Motor bei Drehzahl ½, Vollgas, Gang 1: ${mw.f.toFixed(1)} Hz, Filter ${mw.filter} Hz, Lautstärke ${mw.laut.toFixed(3)} (alt ${pa.map(v => +v.toFixed(3)).join(' / ')})`);
  if (!(ab < 1e-9) || abs(pa[0] - mw.f) > 1e-9 || abs(pa[1] - mw.filter) > 1e-9 || abs(pa[2] - mw.laut) > 1e-9) f.push('Ton');
  // Noten der vier Sender
  const noten = (S0, st) => { const P = []; const S = { radio: 'R', tone: (...a) => P.push('t' + a.map(v => typeof v === 'number' ? v.toFixed(4) : v).join(',')), hiss: (...a) => P.push('h' + a.map(v => typeof v === 'number' ? v.toFixed(4) : v).join(',')) };
    for (let s = 0; s < 64; s++) st.step(S, s % 16, (s / 16 | 0) % st.loop, s * .1, 60 / st.bpm / 4); return P.join('|'); };
  const altS = altTon.STATIONS;
  const gl = C.STATIONS.map((st, i) => altS[i].name === st.name && noten(null, st) === noten(null, altS[i]));
  z.push(`Sender: ${C.STATIONS.map((s, i) => s.name + (gl[i] ? ' gleich' : ' ANDERS')).join(', ')} (64 Schritte je Sender)`); if (gl.some(x => !x)) f.push('Sender');
}

// ---------- (4) Neigen und Rutschen ----------
{
  const src = ALT('40-world.js'), L = src.split('\n');
  const kopf = L.slice(L.findIndex(z => z.startsWith('const CARS={')), L.findIndex(z => z.startsWith('const GEARS=')) + 1).join('\n');
  const i = src.indexOf('function stepCar(c,dt){'), j = src.indexOf('\nfunction ', i + 10), step = src.slice(i, j);
  let reifen = 0;
  const GANGS = [0, 1, 2, 3].map(() => ({ color: '#000', dark: '#000' })), PREIS = { schrott: {} };
  const Game = { car: null, seat: 'drive', t: 0, onLand() {}, onJump() {}, slowmo() {} }, World = { L: { w: 1e9, h: 1e9 }, chunks: { mark() {} } }, Fx = { tyre() { reifen++; }, smoke() {}, flame() {}, streak() {} }, Snd = { play() {} }, T = { WATER: -99, RAMPN: -50, RAMPW: -49 };
  const tileAt = () => 0, surfaceAt = () => 1, isOnScreen = () => true, collideTiles = () => {}, carStatus = () => {}, sinkCar = () => {}, damageCar = () => {}, angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), DIRS = [], rnd = () => 0, random = () => 0;
  const A = eval(kopf.replace(/^const /gm, 'var ') + '\n' + step + '\n;({ CARS, GEARS, stepCar, Game })');
  const folge = t => ({ gang: t < 3 ? 1 : t < 6 ? 2 : t < 12 ? 3 : t < 15 ? 1 : 'R', gas: (t < 11 || (t > 12.5 && t < 14) || t > 15.5) ? 1 : 0, brems: t >= 11 && t < 12 ? 1 : 0, lenk: t > 7 ? Math.sin(t * 0.9) : 0, hand: t > 9 && t < 9.7 });
  const c = { d: A.CARS.klammer, x: 1000, y: 1000, a: -Math.PI / 2, vx: 0, vy: 0, av: 0, z: 0, gear: 1, thr: 0, brk: 0, steer: 0, hb: false, driver: 1 }; A.Game.car = c;
  const k = F.neuesAuto(F.WAGEN.klammer, 1000 * F.KACHEL, 1000 * F.KACHEL, 0), Lk = new F.Lenker(k), frei = { frei: () => true, punktFrei: () => true };
  let ab = 0, gleich = 0, n = 0, rutschBilder = 0, pmax = 0, rmax = 0;
  for (let b = 0; b < 600; b++) { const r0 = reifen;
    for (let s = 0; s < 4; s++) { const e = folge(b / 30), h = 1 / 120; c.gear = e.gang; c.thr = c.gear === 'R' ? -e.gas : e.gas; c.brk = e.brems; c.steer += (e.lenk - c.steer) * Math.min(1, h * 12); c.hb = e.hand; A.stepCar(c, h); }
    k.c.rutschte = false; Lk.vorlauf(1 / 30, folge, frei);
    ab = max(ab, abs(c.pitch - k.c.pitch), abs(c.roll - k.c.roll)); pmax = max(pmax, abs(c.pitch)); rmax = max(rmax, abs(c.roll));
    const ra = reifen > r0, rn = !!k.c.rutschte; n++; if (ra === rn) gleich++; if (ra) rutschBilder++; }
  z.push(`Neigen über 20 s: Nicken und Rollen höchstens ${ab.toExponential(1)} neben stepCar (Ausschlag bis ${pmax.toFixed(2)} / ${rmax.toFixed(2)}); Rutschen in ${gleich} von ${n} Bildern gleich (gerutscht in ${rutschBilder})`);
  if (!(ab < 1e-6) || gleich !== n || !(rutschBilder > 0)) f.push('Neigen/Rutschen');
}
console.log(z.join('\n'));
console.log(f.length ? 'COCKPIT: FEHLER ' + f.join(', ') : 'COCKPIT: ok');
process.exit(f.length ? 1 : 0);
